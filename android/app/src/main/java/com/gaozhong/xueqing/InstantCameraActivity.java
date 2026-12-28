package com.gaozhong.xueqing;

import android.content.Intent;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.util.Size;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.ScaleGestureDetector;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.activity.EdgeToEdge;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.camera.core.Camera;
import androidx.camera.core.CameraSelector;
import androidx.camera.core.FocusMeteringAction;
import androidx.camera.core.ImageCapture;
import androidx.camera.core.ImageCaptureException;
import androidx.camera.core.MeteringPoint;
import androidx.camera.core.Preview;
import androidx.camera.core.ZoomState;
import androidx.camera.core.resolutionselector.ResolutionSelector;
import androidx.camera.core.resolutionselector.ResolutionStrategy;
import androidx.camera.lifecycle.ProcessCameraProvider;
import androidx.camera.view.PreviewView;
import androidx.core.content.ContextCompat;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import com.google.common.util.concurrent.ListenableFuture;
import java.io.File;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

/**
 * In-app instant CameraX viewfinder: tap shutter once to capture a ~1600px JPEG directly
 * into cache without system-camera confirm screens or 50MP full-res stalls.
 */
public class InstantCameraActivity extends AppCompatActivity {

    public static final String EXTRA_PHOTO_PATH = "photo_path";
    public static final int RESULT_FALLBACK_CAMERA = RESULT_FIRST_USER;

    private PreviewView previewView;
    private View flashOverlay;
    private View focusRing;
    private TextView torchBtn;
    private View shutterBtn;
    private LinearLayout zoomBar;

    private Camera camera;
    private ImageCapture imageCapture;
    private ExecutorService cameraExecutor;
    private ScaleGestureDetector scaleGestureDetector;
    private final List<Float> zoomStops = new ArrayList<>();
    private final List<TextView> zoomButtons = new ArrayList<>();
    private long lastScaleEndMs = 0L;
    private float touchDownX = 0f;
    private float touchDownY = 0f;
    private boolean multiTouchSeen = false;
    private boolean torchOn = false;
    private boolean isCapturing = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        cameraExecutor = Executors.newSingleThreadExecutor();
        buildUi();
        startCamera();
    }

    private int dp(float v) {
        return Math.round(TypedValue.applyDimension(
            TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics()
        ));
    }

    private GradientDrawable roundBg(int color, int strokeColor, int strokePx, float radiusPx) {
        GradientDrawable d = new GradientDrawable();
        d.setColor(color);
        d.setCornerRadius(radiusPx);
        if (strokePx > 0) {
            d.setStroke(strokePx, strokeColor);
        }
        return d;
    }

    private void buildUi() {
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);

        // Fullscreen PreviewView
        previewView = new PreviewView(this);
        previewView.setImplementationMode(PreviewView.ImplementationMode.PERFORMANCE);
        previewView.setScaleType(PreviewView.ScaleType.FILL_CENTER);
        root.addView(previewView, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT
        ));

        // Tap-to-focus ring
        focusRing = new View(this);
        int ringSize = dp(68);
        focusRing.setBackground(roundBg(Color.TRANSPARENT, Color.parseColor("#CCFFFFFF"), dp(2), ringSize / 2f));
        focusRing.setVisibility(View.GONE);
        root.addView(focusRing, new FrameLayout.LayoutParams(ringSize, ringSize));

        scaleGestureDetector = new ScaleGestureDetector(this, new ScaleGestureDetector.SimpleOnScaleGestureListener() {
            @Override
            public boolean onScale(@NonNull ScaleGestureDetector detector) {
                if (camera == null) return false;
                ZoomState zs = camera.getCameraInfo().getZoomState().getValue();
                if (zs == null) return false;
                float minZoom = zs.getMinZoomRatio();
                float maxZoom = Math.min(zs.getMaxZoomRatio(), 6.0f);
                float nextZoom = zs.getZoomRatio() * detector.getScaleFactor();
                float clamped = Math.max(minZoom, Math.min(maxZoom, nextZoom));
                camera.getCameraControl().setZoomRatio(clamped);
                return true;
            }

            @Override
            public void onScaleEnd(@NonNull ScaleGestureDetector detector) {
                lastScaleEndMs = System.currentTimeMillis();
            }
        });

        previewView.setOnTouchListener((v, event) -> {
            scaleGestureDetector.onTouchEvent(event);
            int action = event.getActionMasked();
            if (action == MotionEvent.ACTION_DOWN) {
                touchDownX = event.getX();
                touchDownY = event.getY();
                multiTouchSeen = false;
            } else if (action == MotionEvent.ACTION_POINTER_DOWN) {
                multiTouchSeen = true;
            } else if (action == MotionEvent.ACTION_UP) {
                float dx = Math.abs(event.getX() - touchDownX);
                float dy = Math.abs(event.getY() - touchDownY);
                float tapSlop = dp(12);
                boolean recentScale = (System.currentTimeMillis() - lastScaleEndMs) <= 250L;
                if (camera != null
                    && !multiTouchSeen
                    && event.getPointerCount() == 1
                    && !scaleGestureDetector.isInProgress()
                    && !recentScale
                    && dx < tapSlop
                    && dy < tapSlop) {
                    triggerFocus(event.getX(), event.getY());
                    v.performClick();
                }
            }
            return true;
        });

        // Subtle shutter flash overlay
        flashOverlay = new View(this);
        flashOverlay.setBackgroundColor(Color.WHITE);
        flashOverlay.setAlpha(0f);
        flashOverlay.setVisibility(View.GONE);
        root.addView(flashOverlay, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT
        ));

        // Top floating bar (close / hint pill / torch)
        FrameLayout topBar = new FrameLayout(this);
        int topPad = dp(12);
        topBar.setPadding(dp(16), topPad, dp(16), topPad);

        TextView closeBtn = new TextView(this);
        closeBtn.setText("✕");
        closeBtn.setTextColor(Color.WHITE);
        closeBtn.setTextSize(17);
        closeBtn.setGravity(Gravity.CENTER);
        closeBtn.setBackground(roundBg(Color.parseColor("#66000000"), Color.parseColor("#33FFFFFF"), dp(1), dp(22)));
        closeBtn.setOnClickListener(v -> {
            setResult(RESULT_CANCELED);
            finish();
        });
        FrameLayout.LayoutParams closeLp = new FrameLayout.LayoutParams(dp(42), dp(42), Gravity.START | Gravity.CENTER_VERTICAL);
        topBar.addView(closeBtn, closeLp);

        TextView hintPill = new TextView(this);
        hintPill.setText("对准错题 · 按快门直接识别");
        hintPill.setTextColor(Color.WHITE);
        hintPill.setTextSize(12);
        hintPill.setPadding(dp(14), dp(7), dp(14), dp(7));
        hintPill.setGravity(Gravity.CENTER);
        hintPill.setBackground(roundBg(Color.parseColor("#66000000"), Color.parseColor("#2EFFFFFF"), dp(1), dp(20)));
        FrameLayout.LayoutParams hintLp = new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.CENTER
        );
        topBar.addView(hintPill, hintLp);

        torchBtn = new TextView(this);
        torchBtn.setText("补光");
        torchBtn.setTextColor(Color.WHITE);
        torchBtn.setTextSize(12);
        torchBtn.setGravity(Gravity.CENTER);
        torchBtn.setBackground(roundBg(Color.parseColor("#66000000"), Color.parseColor("#33FFFFFF"), dp(1), dp(22)));
        torchBtn.setOnClickListener(v -> toggleTorch());
        FrameLayout.LayoutParams torchLp = new FrameLayout.LayoutParams(dp(48), dp(42), Gravity.END | Gravity.CENTER_VERTICAL);
        topBar.addView(torchBtn, torchLp);

        root.addView(topBar, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.TOP
        ));

        // Bottom stack: floating zoom pill above shutter bar
        LinearLayout bottomStack = new LinearLayout(this);
        bottomStack.setOrientation(LinearLayout.VERTICAL);
        bottomStack.setGravity(Gravity.CENTER_HORIZONTAL);

        zoomBar = new LinearLayout(this);
        zoomBar.setOrientation(LinearLayout.HORIZONTAL);
        zoomBar.setGravity(Gravity.CENTER);
        zoomBar.setPadding(dp(4), dp(4), dp(4), dp(4));
        zoomBar.setBackground(roundBg(Color.parseColor("#66000000"), Color.parseColor("#2EFFFFFF"), dp(1), dp(22)));
        zoomBar.setVisibility(View.GONE);
        LinearLayout.LayoutParams zoomBarLp = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT
        );
        zoomBarLp.bottomMargin = dp(14);
        bottomStack.addView(zoomBar, zoomBarLp);

        FrameLayout bottomBar = new FrameLayout(this);
        bottomBar.setPadding(dp(24), dp(18), dp(24), dp(28));
        bottomBar.setBackgroundColor(Color.parseColor("#55000000"));

        int outerSize = dp(76);
        FrameLayout shutterOuter = new FrameLayout(this);
        shutterOuter.setBackground(roundBg(Color.TRANSPARENT, Color.WHITE, dp(4), outerSize / 2f));
        shutterBtn = new View(this);
        int innerSize = dp(60);
        shutterBtn.setBackground(roundBg(Color.WHITE, Color.TRANSPARENT, 0, innerSize / 2f));
        shutterOuter.addView(shutterBtn, new FrameLayout.LayoutParams(innerSize, innerSize, Gravity.CENTER));
        shutterOuter.setOnClickListener(v -> takeInstantPhoto());

        bottomBar.addView(shutterOuter, new FrameLayout.LayoutParams(outerSize, outerSize, Gravity.CENTER));
        bottomStack.addView(bottomBar, new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT
        ));
        root.addView(bottomStack, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM
        ));

        // Safe-area insets
        ViewCompat.setOnApplyWindowInsetsListener(root, (view, windowInsets) -> {
            Insets insets = windowInsets.getInsets(WindowInsetsCompat.Type.systemBars());
            topBar.setPadding(dp(16), insets.top + dp(10), dp(16), dp(10));
            bottomBar.setPadding(dp(24), dp(18), dp(24), insets.bottom + dp(24));
            return windowInsets;
        });

        setContentView(root);
    }

    private void triggerFocus(float x, float y) {
        if (camera == null) return;
        MeteringPoint point = previewView.getMeteringPointFactory().createPoint(x, y);
        FocusMeteringAction action = new FocusMeteringAction.Builder(point, FocusMeteringAction.FLAG_AF | FocusMeteringAction.FLAG_AE)
            .setAutoCancelDuration(3, TimeUnit.SECONDS)
            .build();
        camera.getCameraControl().startFocusAndMetering(action);

        int half = dp(34);
        FrameLayout.LayoutParams lp = (FrameLayout.LayoutParams) focusRing.getLayoutParams();
        lp.leftMargin = Math.max(0, Math.round(x - half));
        lp.topMargin = Math.max(0, Math.round(y - half));
        focusRing.setLayoutParams(lp);
        focusRing.animate().cancel();
        focusRing.setVisibility(View.VISIBLE);
        focusRing.setAlpha(1f);
        focusRing.setScaleX(1.22f);
        focusRing.setScaleY(1.22f);
        focusRing.animate()
            .scaleX(1f)
            .scaleY(1f)
            .setDuration(150)
            .withEndAction(() -> focusRing.animate().alpha(0f).setStartDelay(550).setDuration(240).withEndAction(() -> focusRing.setVisibility(View.GONE)).start())
            .start();
    }

    private void toggleTorch() {
        if (camera == null || !camera.getCameraInfo().hasFlashUnit()) return;
        torchOn = !torchOn;
        camera.getCameraControl().enableTorch(torchOn);
        torchBtn.setBackground(roundBg(
            torchOn ? Color.parseColor("#E62563EB") : Color.parseColor("#66000000"),
            torchOn ? Color.WHITE : Color.parseColor("#33FFFFFF"),
            dp(1),
            dp(22)
        ));
        torchBtn.setText(torchOn ? "已开" : "补光");
    }

    private void startCamera() {
        ListenableFuture<ProcessCameraProvider> future = ProcessCameraProvider.getInstance(this);
        future.addListener(() -> {
            try {
                ProcessCameraProvider provider = future.get();
                Preview preview = new Preview.Builder().build();
                preview.setSurfaceProvider(previewView.getSurfaceProvider());

                ResolutionSelector selector = new ResolutionSelector.Builder()
                    .setResolutionStrategy(new ResolutionStrategy(
                        new Size(1600, 1200),
                        ResolutionStrategy.FALLBACK_RULE_CLOSEST_HIGHER_THEN_LOWER
                    ))
                    .build();

                imageCapture = new ImageCapture.Builder()
                    .setCaptureMode(ImageCapture.CAPTURE_MODE_MINIMIZE_LATENCY)
                    .setResolutionSelector(selector)
                    .setJpegQuality(88)
                    .setTargetRotation(previewView.getDisplay() != null ? previewView.getDisplay().getRotation() : 0)
                    .build();

                provider.unbindAll();
                camera = provider.bindToLifecycle(this, CameraSelector.DEFAULT_BACK_CAMERA, preview, imageCapture);
                if (!camera.getCameraInfo().hasFlashUnit()) {
                    torchBtn.setVisibility(View.GONE);
                }
                setupZoomControls();
            } catch (Exception ex) {
                setResult(RESULT_FALLBACK_CAMERA);
                finish();
            }
        }, ContextCompat.getMainExecutor(this));
    }

    private void setupZoomControls() {
        if (camera == null) return;
        ZoomState initial = camera.getCameraInfo().getZoomState().getValue();
        float minZoom = initial != null ? initial.getMinZoomRatio() : 1.0f;
        float maxZoom = initial != null ? initial.getMaxZoomRatio() : 1.0f;

        zoomStops.clear();
        zoomButtons.clear();
        zoomBar.removeAllViews();

        if (minZoom <= 0.75f) {
            zoomStops.add(Math.max(minZoom, 0.6f));
        }
        zoomStops.add(1.0f);
        if (maxZoom >= 2.0f) {
            zoomStops.add(2.0f);
        }
        if (maxZoom >= 3.0f) {
            zoomStops.add(3.0f);
        }

        if (zoomStops.size() <= 1) {
            zoomBar.setVisibility(View.GONE);
            return;
        }

        for (int i = 0; i < zoomStops.size(); i++) {
            final float target = zoomStops.get(i);
            TextView btn = new TextView(this);
            btn.setText(formatZoomLabel(target));
            btn.setTextSize(12);
            btn.setGravity(Gravity.CENTER);
            int size = dp(38);
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(size, size);
            if (i > 0) lp.leftMargin = dp(4);
            btn.setOnClickListener(v -> {
                if (camera != null) {
                    camera.getCameraControl().setZoomRatio(target);
                }
            });
            zoomBar.addView(btn, lp);
            zoomButtons.add(btn);
        }
        zoomBar.setVisibility(View.VISIBLE);
        camera.getCameraInfo().getZoomState().observe(this, this::updateZoomUi);
    }

    private static String formatZoomLabel(float ratio) {
        if (Math.abs(ratio - Math.round(ratio)) < 0.05f) {
            return Math.round(ratio) + "x";
        }
        return String.format(Locale.US, "%.1fx", ratio);
    }

    private void updateZoomUi(ZoomState state) {
        if (state == null || zoomStops.isEmpty()) return;
        float current = state.getZoomRatio();
        int activeIdx = 0;
        float bestDiff = Float.MAX_VALUE;
        for (int i = 0; i < zoomStops.size(); i++) {
            float diff = Math.abs(zoomStops.get(i) - current);
            if (diff < bestDiff) {
                bestDiff = diff;
                activeIdx = i;
            }
        }
        for (int i = 0; i < zoomButtons.size(); i++) {
            TextView btn = zoomButtons.get(i);
            float stop = zoomStops.get(i);
            if (i == activeIdx) {
                btn.setBackground(roundBg(Color.WHITE, Color.TRANSPARENT, 0, dp(19)));
                btn.setTextColor(Color.parseColor("#0F172A"));
                btn.setText(formatZoomLabel(current));
            } else {
                btn.setBackground(roundBg(Color.TRANSPARENT, Color.TRANSPARENT, 0, dp(19)));
                btn.setTextColor(Color.parseColor("#CCFFFFFF"));
                btn.setText(formatZoomLabel(stop));
            }
        }
    }

    private void takeInstantPhoto() {
        if (isCapturing || imageCapture == null) return;
        isCapturing = true;

        // Instant tactile visual feedback
        shutterBtn.animate().scaleX(0.84f).scaleY(0.84f).setDuration(70).withEndAction(() ->
            shutterBtn.animate().scaleX(1f).scaleY(1f).setDuration(100).start()
        ).start();
        flashOverlay.setVisibility(View.VISIBLE);
        flashOverlay.setAlpha(0.65f);
        flashOverlay.animate().alpha(0f).setDuration(160).withEndAction(() -> flashOverlay.setVisibility(View.GONE)).start();

        File dir = new File(getCacheDir(), "captures");
        if (!dir.exists() && !dir.mkdirs()) {
            setResult(RESULT_FALLBACK_CAMERA);
            finish();
            return;
        }
        File outFile = new File(dir, "cap_" + System.currentTimeMillis() + ".jpg");
        ImageCapture.OutputFileOptions opts = new ImageCapture.OutputFileOptions.Builder(outFile).build();

        imageCapture.takePicture(opts, cameraExecutor, new ImageCapture.OnImageSavedCallback() {
            @Override
            public void onImageSaved(@NonNull ImageCapture.OutputFileResults output) {
                runOnUiThread(() -> {
                    Intent data = new Intent();
                    data.putExtra(EXTRA_PHOTO_PATH, outFile.getAbsolutePath());
                    setResult(RESULT_OK, data);
                    finish();
                    overridePendingTransition(0, 0);
                });
            }

            @Override
            public void onError(@NonNull ImageCaptureException exception) {
                runOnUiThread(() -> {
                    if (outFile.exists()) outFile.delete();
                    setResult(RESULT_FALLBACK_CAMERA);
                    finish();
                });
            }
        });
    }

    @Override
    protected void onDestroy() {
        if (cameraExecutor != null) {
            cameraExecutor.shutdown();
        }
        super.onDestroy();
    }
}
