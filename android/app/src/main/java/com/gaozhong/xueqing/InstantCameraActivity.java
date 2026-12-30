package com.gaozhong.xueqing;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.PorterDuff;
import android.graphics.PorterDuffXfermode;
import android.graphics.RectF;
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
import androidx.camera.core.UseCaseGroup;
import androidx.camera.core.ViewPort;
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
 * In-app instant CameraX viewfinder with live resizable single-question crop frame.
 * Mode ("框选单题" vs "整页全拍") is persisted across launches; zero post-shutter confirm screens.
 */
public class InstantCameraActivity extends AppCompatActivity {

    public static final String EXTRA_PHOTO_PATH = "photo_path";
    public static final String EXTRA_CROP_RECT = "crop_rect";
    public static final String EXTRA_PREVIEW_ASPECT = "preview_aspect";
    public static final int RESULT_FALLBACK_CAMERA = RESULT_FIRST_USER;

    private static final String PREFS_NAME = "fast_capture_state";
    private static final String KEY_CROP_MODE = "camera_crop_mode";

    private PreviewView previewView;
    private CropOverlayView cropOverlay;
    private View flashOverlay;
    private View focusRing;
    private TextView modeCropBtn;
    private TextView modeFullBtn;
    private LinearLayout hintRow;
    private TextView hintText;
    private TextView clearBoxBtn;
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
    private float lastMoveX = 0f;
    private float lastMoveY = 0f;
    private int dragMode = DRAG_NONE;
    private boolean drawStarted = false;
    private boolean prevHadBox = false;
    private final RectF prevBox = new RectF();
    private boolean multiTouchSeen = false;
    private boolean torchOn = false;
    private boolean isCapturing = false;
    private boolean cropMode = true;

    private static final int DRAG_NONE = 0;
    private static final int DRAG_MOVE = 1;
    private static final int DRAG_LEFT = 2;
    private static final int DRAG_RIGHT = 4;
    private static final int DRAG_TOP = 8;
    private static final int DRAG_BOTTOM = 16;
    private static final int DRAG_DRAW = 32;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        SharedPreferences prefs = getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        cropMode = prefs.getBoolean(KEY_CROP_MODE, true);

        cameraExecutor = Executors.newSingleThreadExecutor();
        buildUi();
        previewView.post(this::startCamera);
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

    private void setCropMode(boolean enabled) {
        cropMode = enabled;
        getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putBoolean(KEY_CROP_MODE, enabled)
            .apply();
        updateModeToggleUi();
        if (cropOverlay != null) {
            cropOverlay.setVisibility(enabled ? View.VISIBLE : View.GONE);
        }
        updateHintBarUi();
    }

    private void updateHintBarUi() {
        if (hintRow == null || hintText == null || clearBoxBtn == null || cropOverlay == null) return;
        if (!cropMode) {
            hintRow.setVisibility(View.GONE);
            return;
        }
        hintRow.setVisibility(View.VISIBLE);
        if (!cropOverlay.hasBox()) {
            hintText.setText("手指斜划框出单题 · 不划则拍整页");
            clearBoxBtn.setVisibility(View.GONE);
        } else {
            hintText.setText("拖边微调 · 框外直接重划");
            clearBoxBtn.setVisibility(View.VISIBLE);
        }
    }

    private void updateModeToggleUi() {
        if (modeCropBtn == null || modeFullBtn == null) return;
        if (cropMode) {
            modeCropBtn.setBackground(roundBg(Color.WHITE, Color.TRANSPARENT, 0, dp(16)));
            modeCropBtn.setTextColor(Color.parseColor("#0F172A"));
            modeFullBtn.setBackground(roundBg(Color.TRANSPARENT, Color.TRANSPARENT, 0, dp(16)));
            modeFullBtn.setTextColor(Color.parseColor("#CCFFFFFF"));
        } else {
            modeFullBtn.setBackground(roundBg(Color.WHITE, Color.TRANSPARENT, 0, dp(16)));
            modeFullBtn.setTextColor(Color.parseColor("#0F172A"));
            modeCropBtn.setBackground(roundBg(Color.TRANSPARENT, Color.TRANSPARENT, 0, dp(16)));
            modeCropBtn.setTextColor(Color.parseColor("#CCFFFFFF"));
        }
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

        // Live resizable single-question crop overlay
        cropOverlay = new CropOverlayView(this);
        cropOverlay.setVisibility(cropMode ? View.VISIBLE : View.GONE);
        root.addView(cropOverlay, new FrameLayout.LayoutParams(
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
            float x = event.getX();
            float y = event.getY();

            if (action == MotionEvent.ACTION_DOWN) {
                touchDownX = x;
                touchDownY = y;
                lastMoveX = x;
                lastMoveY = y;
                multiTouchSeen = false;
                drawStarted = false;
                if (cropMode) {
                    int hit = cropOverlay.hasBox() ? cropOverlay.hitTest(x, y) : DRAG_NONE;
                    if (hit != DRAG_NONE) {
                        dragMode = hit;
                    } else if (cropOverlay.isInSafeVerticalArea(y)) {
                        dragMode = DRAG_DRAW;
                        prevHadBox = cropOverlay.hasBox();
                        if (prevHadBox) {
                            cropOverlay.copyBoxTo(prevBox);
                        }
                    } else {
                        dragMode = DRAG_NONE;
                    }
                } else {
                    dragMode = DRAG_NONE;
                }
            } else if (action == MotionEvent.ACTION_POINTER_DOWN) {
                multiTouchSeen = true;
                if (dragMode == DRAG_DRAW && drawStarted) {
                    cropOverlay.restoreBox(prevHadBox, prevBox);
                    updateHintBarUi();
                }
                dragMode = DRAG_NONE;
                drawStarted = false;
            } else if (action == MotionEvent.ACTION_MOVE) {
                if (!multiTouchSeen && !scaleGestureDetector.isInProgress() && cropMode && dragMode != DRAG_NONE) {
                    float totalMove = (float) Math.hypot(x - touchDownX, y - touchDownY);
                    if (dragMode == DRAG_DRAW) {
                        if (drawStarted || totalMove > dp(10)) {
                            drawStarted = true;
                            cropOverlay.updateDrawRect(touchDownX, touchDownY, x, y);
                        }
                    } else {
                        float dx = x - lastMoveX;
                        float dy = y - lastMoveY;
                        if (dragMode != DRAG_MOVE || totalMove > dp(10)) {
                            cropOverlay.applyDrag(dragMode, dx, dy);
                        }
                    }
                    lastMoveX = x;
                    lastMoveY = y;
                }
            } else if (action == MotionEvent.ACTION_UP || action == MotionEvent.ACTION_CANCEL) {
                if (dragMode == DRAG_DRAW && drawStarted) {
                    if (action == MotionEvent.ACTION_UP) {
                        boolean accepted = cropOverlay.finishDrawRect();
                        if (!accepted) {
                            cropOverlay.restoreBox(prevHadBox, prevBox);
                        }
                    } else {
                        cropOverlay.restoreBox(prevHadBox, prevBox);
                    }
                    updateHintBarUi();
                } else if (action == MotionEvent.ACTION_UP) {
                    float dx = Math.abs(x - touchDownX);
                    float dy = Math.abs(y - touchDownY);
                    float tapSlop = dp(12);
                    boolean recentScale = (System.currentTimeMillis() - lastScaleEndMs) <= 250L;
                    if (camera != null
                        && !multiTouchSeen
                        && event.getPointerCount() == 1
                        && !scaleGestureDetector.isInProgress()
                        && !recentScale
                        && dx < tapSlop
                        && dy < tapSlop
                        && cropOverlay.isInSafeVerticalArea(y)) {
                        triggerFocus(x, y);
                        v.performClick();
                    }
                }
                dragMode = DRAG_NONE;
                drawStarted = false;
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

        // Top floating bar (close / mode switch pill / torch)
        FrameLayout topBar = new FrameLayout(this);
        topBar.setPadding(dp(16), dp(12), dp(16), dp(12));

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
        topBar.addView(closeBtn, new FrameLayout.LayoutParams(dp(42), dp(42), Gravity.START | Gravity.CENTER_VERTICAL));

        LinearLayout modePill = new LinearLayout(this);
        modePill.setOrientation(LinearLayout.HORIZONTAL);
        modePill.setPadding(dp(3), dp(3), dp(3), dp(3));
        modePill.setBackground(roundBg(Color.parseColor("#66000000"), Color.parseColor("#2EFFFFFF"), dp(1), dp(20)));

        modeCropBtn = new TextView(this);
        modeCropBtn.setText("划框单题");
        modeCropBtn.setTextSize(12);
        modeCropBtn.setPadding(dp(13), dp(6), dp(13), dp(6));
        modeCropBtn.setGravity(Gravity.CENTER);
        modeCropBtn.setOnClickListener(v -> setCropMode(true));

        modeFullBtn = new TextView(this);
        modeFullBtn.setText("整页全拍");
        modeFullBtn.setTextSize(12);
        modeFullBtn.setPadding(dp(13), dp(6), dp(13), dp(6));
        modeFullBtn.setGravity(Gravity.CENTER);
        modeFullBtn.setOnClickListener(v -> setCropMode(false));

        modePill.addView(modeCropBtn);
        modePill.addView(modeFullBtn);
        updateModeToggleUi();

        topBar.addView(modePill, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.CENTER
        ));

        torchBtn = new TextView(this);
        torchBtn.setText("补光");
        torchBtn.setTextColor(Color.WHITE);
        torchBtn.setTextSize(12);
        torchBtn.setGravity(Gravity.CENTER);
        torchBtn.setBackground(roundBg(Color.parseColor("#66000000"), Color.parseColor("#33FFFFFF"), dp(1), dp(22)));
        torchBtn.setOnClickListener(v -> toggleTorch());
        topBar.addView(torchBtn, new FrameLayout.LayoutParams(dp(48), dp(42), Gravity.END | Gravity.CENTER_VERTICAL));

        LinearLayout topStack = new LinearLayout(this);
        topStack.setOrientation(LinearLayout.VERTICAL);
        topStack.setGravity(Gravity.CENTER_HORIZONTAL);
        topStack.addView(topBar, new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT
        ));

        hintRow = new LinearLayout(this);
        hintRow.setOrientation(LinearLayout.HORIZONTAL);
        hintRow.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams hintRowLp = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT
        );
        hintRowLp.topMargin = dp(4);

        hintText = new TextView(this);
        hintText.setTextColor(Color.parseColor("#F1F5F9"));
        hintText.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f);
        hintText.setPadding(dp(12), dp(5), dp(12), dp(5));
        hintText.setBackground(roundBg(Color.parseColor("#78000000"), Color.parseColor("#26FFFFFF"), dp(1), dp(14)));
        hintRow.addView(hintText);

        clearBoxBtn = new TextView(this);
        clearBoxBtn.setText("清除框");
        clearBoxBtn.setTextColor(Color.WHITE);
        clearBoxBtn.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11.5f);
        clearBoxBtn.setPadding(dp(10), dp(5), dp(10), dp(5));
        clearBoxBtn.setBackground(roundBg(Color.parseColor("#991E293B"), Color.parseColor("#66FFFFFF"), dp(1), dp(14)));
        LinearLayout.LayoutParams clearLp = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT
        );
        clearLp.setMarginStart(dp(8));
        clearBoxBtn.setOnClickListener(v -> {
            cropOverlay.clearBox();
            updateHintBarUi();
        });
        hintRow.addView(clearBoxBtn, clearLp);

        topStack.addView(hintRow, hintRowLp);
        updateHintBarUi();

        root.addView(topStack, new FrameLayout.LayoutParams(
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

        // Safe-area insets + keep crop bounds strictly between top and bottom stacks
        ViewCompat.setOnApplyWindowInsetsListener(root, (view, windowInsets) -> {
            Insets insets = windowInsets.getInsets(WindowInsetsCompat.Type.systemBars());
            topBar.setPadding(dp(16), insets.top + dp(10), dp(16), dp(8));
            bottomBar.setPadding(dp(24), dp(18), dp(24), insets.bottom + dp(24));
            root.post(() -> cropOverlay.setVerticalBounds(topStack.getBottom() + dp(6), bottomStack.getTop() - dp(6)));
            return windowInsets;
        });
        root.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) ->
            cropOverlay.setVerticalBounds(topStack.getBottom() + dp(6), bottomStack.getTop() - dp(6))
        );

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
                        new Size(2400, 1800),
                        ResolutionStrategy.FALLBACK_RULE_CLOSEST_HIGHER_THEN_LOWER
                    ))
                    .build();

                imageCapture = new ImageCapture.Builder()
                    .setCaptureMode(ImageCapture.CAPTURE_MODE_MINIMIZE_LATENCY)
                    .setResolutionSelector(selector)
                    .setJpegQuality(90)
                    .setTargetRotation(previewView.getDisplay() != null ? previewView.getDisplay().getRotation() : 0)
                    .build();

                provider.unbindAll();
                ViewPort viewPort = previewView.getViewPort();
                if (viewPort != null) {
                    UseCaseGroup group = new UseCaseGroup.Builder()
                        .addUseCase(preview)
                        .addUseCase(imageCapture)
                        .setViewPort(viewPort)
                        .build();
                    camera = provider.bindToLifecycle(this, CameraSelector.DEFAULT_BACK_CAMERA, group);
                } else {
                    camera = provider.bindToLifecycle(this, CameraSelector.DEFAULT_BACK_CAMERA, preview, imageCapture);
                }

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

        final boolean applyCrop = cropMode && cropOverlay.hasBox();
        final float[] normCrop = applyCrop ? cropOverlay.getNormalizedRect() : null;
        final float previewAspect = previewView.getHeight() > 0
            ? (float) previewView.getWidth() / previewView.getHeight()
            : 0f;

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
                    if (applyCrop && normCrop != null) {
                        data.putExtra(EXTRA_CROP_RECT, normCrop);
                        data.putExtra(EXTRA_PREVIEW_ASPECT, previewAspect);
                    }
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

    /**
     * Live viewfinder mask supporting freehand swipe-to-box, ultra-slim 1-line boxes,
     * and edge/corner fine-tuning once a box exists.
     */
    private final class CropOverlayView extends View {
        private final Paint maskPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Paint clearPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Paint borderPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Paint handlePaint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final RectF box = new RectF();
        private boolean hasBox = false;

        private int safeTopPx = 0;
        private int safeBottomPx = 0;

        CropOverlayView(Context context) {
            super(context);
            setLayerType(LAYER_TYPE_HARDWARE, null);
            maskPaint.setColor(Color.parseColor("#88000000"));
            clearPaint.setXfermode(new PorterDuffXfermode(PorterDuff.Mode.CLEAR));

            borderPaint.setStyle(Paint.Style.STROKE);
            borderPaint.setStrokeWidth(dp(1.5f));
            borderPaint.setColor(Color.parseColor("#E6FFFFFF"));

            handlePaint.setColor(Color.WHITE);
            handlePaint.setStyle(Paint.Style.FILL);
        }

        private float minNormW() {
            int w = getWidth();
            return w > 0 ? Math.max(0.09f, (float) dp(42) / w) : 0.10f;
        }

        private float minNormH() {
            int h = getHeight();
            return h > 0 ? Math.max(0.030f, (float) dp(24) / h) : 0.032f;
        }

        boolean hasBox() {
            return hasBox;
        }

        void clearBox() {
            hasBox = false;
            invalidate();
        }

        void copyBoxTo(RectF out) {
            out.set(box);
        }

        void restoreBox(boolean had, RectF prev) {
            hasBox = had;
            if (had) {
                box.set(prev);
            }
            invalidate();
        }

        boolean isInSafeVerticalArea(float y) {
            if (safeBottomPx <= safeTopPx) return true;
            return y >= safeTopPx && y <= safeBottomPx;
        }

        void setVerticalBounds(int topPx, int bottomPx) {
            if (bottomPx <= topPx + dp(120)) return;
            safeTopPx = topPx;
            safeBottomPx = bottomPx;
            if (hasBox) {
                clampBoxToBounds();
                invalidate();
            }
        }

        private float minNormTop() {
            int h = getHeight();
            return h > 0 && safeTopPx > 0 ? Math.max(0.04f, (float) safeTopPx / h) : 0.12f;
        }

        private float maxNormBottom() {
            int h = getHeight();
            return h > 0 && safeBottomPx > 0 ? Math.min(0.96f, (float) safeBottomPx / h) : 0.78f;
        }

        private void clampBoxToBounds() {
            float topLimit = minNormTop();
            float botLimit = maxNormBottom();
            float minW = minNormW();
            float minH = minNormH();
            if (botLimit - topLimit < minH) return;
            if (box.height() > botLimit - topLimit) {
                box.top = topLimit;
                box.bottom = botLimit;
            } else {
                if (box.top < topLimit) {
                    float shift = topLimit - box.top;
                    box.top += shift;
                    box.bottom += shift;
                }
                if (box.bottom > botLimit) {
                    float shift = box.bottom - botLimit;
                    box.top -= shift;
                    box.bottom -= shift;
                }
            }
            box.left = Math.max(0.01f, Math.min(0.99f - minW, box.left));
            box.right = Math.max(box.left + minW, Math.min(0.99f, box.right));
        }

        void updateDrawRect(float x0, float y0, float x1, float y1) {
            int w = getWidth();
            int h = getHeight();
            if (w <= 0 || h <= 0) return;
            float minX = w * 0.01f;
            float maxX = w * 0.99f;
            float minY = minNormTop() * h;
            float maxY = maxNormBottom() * h;

            float cx0 = Math.max(minX, Math.min(maxX, x0));
            float cx1 = Math.max(minX, Math.min(maxX, x1));
            float cy0 = Math.max(minY, Math.min(maxY, y0));
            float cy1 = Math.max(minY, Math.min(maxY, y1));

            box.set(
                Math.min(cx0, cx1) / w,
                Math.min(cy0, cy1) / h,
                Math.max(cx0, cx1) / w,
                Math.max(cy0, cy1) / h
            );
            hasBox = true;
            invalidate();
        }

        boolean finishDrawRect() {
            int w = getWidth();
            int h = getHeight();
            if (w <= 0 || h <= 0 || !hasBox) return false;
            float pw = box.width() * w;
            float ph = box.height() * h;
            if (pw < dp(24) && ph < dp(18)) {
                return false;
            }
            float minW = minNormW();
            float minH = minNormH();
            float topLimit = minNormTop();
            float botLimit = maxNormBottom();

            if (box.width() < minW) {
                float cx = box.centerX();
                float left = cx - minW / 2f;
                float right = cx + minW / 2f;
                if (left < 0.01f) {
                    left = 0.01f;
                    right = Math.min(0.99f, left + minW);
                } else if (right > 0.99f) {
                    right = 0.99f;
                    left = Math.max(0.01f, right - minW);
                }
                box.left = left;
                box.right = right;
            }
            if (box.height() < minH) {
                float cy = box.centerY();
                float top = cy - minH / 2f;
                float bottom = cy + minH / 2f;
                if (top < topLimit) {
                    top = topLimit;
                    bottom = Math.min(botLimit, top + minH);
                } else if (bottom > botLimit) {
                    bottom = botLimit;
                    top = Math.max(topLimit, bottom - minH);
                }
                box.top = top;
                box.bottom = bottom;
            }
            invalidate();
            return true;
        }

        private RectF getPixelRect() {
            int w = getWidth();
            int h = getHeight();
            return new RectF(box.left * w, box.top * h, box.right * w, box.bottom * h);
        }

        int hitTest(float x, float y) {
            if (!hasBox || getWidth() <= 0 || getHeight() <= 0) return DRAG_NONE;
            RectF r = getPixelRect();
            float outSlop = dp(24);
            float inSlopX = Math.min(dp(18), r.width() * 0.28f);
            float inSlopY = Math.min(dp(18), r.height() * 0.28f);

            boolean inXRange = x >= r.left - outSlop && x <= r.right + outSlop;
            boolean inYRange = y >= r.top - outSlop && y <= r.bottom + outSlop;
            if (!inXRange || !inYRange) return DRAG_NONE;

            boolean hitLeft = x >= r.left - outSlop && x <= r.left + inSlopX;
            boolean hitRight = x >= r.right - inSlopX && x <= r.right + outSlop;
            boolean hitTop = y >= r.top - outSlop && y <= r.top + inSlopY;
            boolean hitBottom = y >= r.bottom - inSlopY && y <= r.bottom + outSlop;

            int mode = DRAG_NONE;
            if (hitLeft && hitRight) {
                mode |= (Math.abs(x - r.left) <= Math.abs(x - r.right)) ? DRAG_LEFT : DRAG_RIGHT;
            } else if (hitLeft) {
                mode |= DRAG_LEFT;
            } else if (hitRight) {
                mode |= DRAG_RIGHT;
            }

            if (hitTop && hitBottom) {
                mode |= (Math.abs(y - r.top) <= Math.abs(y - r.bottom)) ? DRAG_TOP : DRAG_BOTTOM;
            } else if (hitTop) {
                mode |= DRAG_TOP;
            } else if (hitBottom) {
                mode |= DRAG_BOTTOM;
            }

            if (mode != DRAG_NONE) return mode;
            if (r.contains(x, y)) return DRAG_MOVE;
            return DRAG_NONE;
        }

        void applyDrag(int mode, float dxPx, float dyPx) {
            int w = getWidth();
            int h = getHeight();
            if (!hasBox || w <= 0 || h <= 0) return;
            float dx = dxPx / w;
            float dy = dyPx / h;
            float topLimit = minNormTop();
            float botLimit = maxNormBottom();
            float minW = minNormW();
            float minH = minNormH();

            if (mode == DRAG_MOVE) {
                float bw = box.width();
                float bh = box.height();
                float nextLeft = Math.max(0.01f, Math.min(0.99f - bw, box.left + dx));
                float nextTop = Math.max(topLimit, Math.min(botLimit - bh, box.top + dy));
                box.set(nextLeft, nextTop, nextLeft + bw, nextTop + bh);
            } else {
                if ((mode & DRAG_LEFT) != 0) {
                    box.left = Math.max(0.01f, Math.min(box.right - minW, box.left + dx));
                }
                if ((mode & DRAG_RIGHT) != 0) {
                    box.right = Math.min(0.99f, Math.max(box.left + minW, box.right + dx));
                }
                if ((mode & DRAG_TOP) != 0) {
                    box.top = Math.max(topLimit, Math.min(box.bottom - minH, box.top + dy));
                }
                if ((mode & DRAG_BOTTOM) != 0) {
                    box.bottom = Math.min(botLimit, Math.max(box.top + minH, box.bottom + dy));
                }
            }
            invalidate();
        }

        float[] getNormalizedRect() {
            return new float[] { box.left, box.top, box.right, box.bottom };
        }

        @Override
        protected void onDraw(@NonNull Canvas canvas) {
            super.onDraw(canvas);
            if (!hasBox) return;
            int w = getWidth();
            int h = getHeight();
            if (w <= 0 || h <= 0) return;

            RectF r = getPixelRect();
            float minDim = Math.min(r.width(), r.height());
            float cornerR = Math.min(dp(8), minDim * 0.25f);

            // Dimmed outer mask with punched-out bright window
            canvas.drawRect(0, 0, w, h, maskPaint);
            canvas.drawRoundRect(r, cornerR, cornerR, clearPaint);
            canvas.drawRoundRect(r, cornerR, cornerR, borderPaint);

            // Adaptive corner L-brackets
            float cLen = Math.min(dp(16), minDim * 0.34f);
            float cThick = dp(3f);
            float rad = dp(1.5f);
            // TL
            canvas.drawRoundRect(r.left - cThick / 2, r.top - cThick / 2, r.left + cLen, r.top + cThick / 2, rad, rad, handlePaint);
            canvas.drawRoundRect(r.left - cThick / 2, r.top - cThick / 2, r.left + cThick / 2, r.top + cLen, rad, rad, handlePaint);
            // TR
            canvas.drawRoundRect(r.right - cLen, r.top - cThick / 2, r.right + cThick / 2, r.top + cThick / 2, rad, rad, handlePaint);
            canvas.drawRoundRect(r.right - cThick / 2, r.top - cThick / 2, r.right + cThick / 2, r.top + cLen, rad, rad, handlePaint);
            // BL
            canvas.drawRoundRect(r.left - cThick / 2, r.bottom - cThick / 2, r.left + cLen, r.bottom + cThick / 2, rad, rad, handlePaint);
            canvas.drawRoundRect(r.left - cThick / 2, r.bottom - cLen, r.left + cThick / 2, r.bottom + cThick / 2, rad, rad, handlePaint);
            // BR
            canvas.drawRoundRect(r.right - cLen, r.bottom - cThick / 2, r.right + cThick / 2, r.bottom + cThick / 2, rad, rad, handlePaint);
            canvas.drawRoundRect(r.right - cThick / 2, r.bottom - cLen, r.right + cThick / 2, r.bottom + cThick / 2, rad, rad, handlePaint);

            // Top & bottom center pill handles (only when wide enough to stay clear of corners)
            if (r.width() >= dp(76)) {
                float hBarW = Math.min(dp(38), r.width() * 0.32f);
                float hBarH = dp(3.5f);
                float cx = r.centerX();
                canvas.drawRoundRect(cx - hBarW / 2, r.top - hBarH / 2, cx + hBarW / 2, r.top + hBarH / 2, hBarH / 2, hBarH / 2, handlePaint);
                canvas.drawRoundRect(cx - hBarW / 2, r.bottom - hBarH / 2, cx + hBarW / 2, r.bottom + hBarH / 2, hBarH / 2, hBarH / 2, handlePaint);
            }

            // Left & right side pill handles (only when tall enough to stay clear of corners)
            if (r.height() >= dp(46)) {
                float vBarW = dp(3.5f);
                float vBarH = Math.min(dp(24), r.height() * 0.34f);
                float cy = r.centerY();
                canvas.drawRoundRect(r.left - vBarW / 2, cy - vBarH / 2, r.left + vBarW / 2, cy + vBarH / 2, vBarW / 2, vBarW / 2, handlePaint);
                canvas.drawRoundRect(r.right - vBarW / 2, cy - vBarH / 2, r.right + vBarW / 2, cy + vBarH / 2, vBarW / 2, vBarW / 2, handlePaint);
            }
        }
    }
}
