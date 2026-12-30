package com.gaozhong.xueqing;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Matrix;
import android.net.Uri;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import androidx.core.content.FileProvider;
import androidx.exifinterface.media.ExifInterface;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Zero-jank native photo capture & gallery picker plugin.
 * All image decoding, inSampleSize downsampling, EXIF rotation, scaling, and JPEG/Base64 encoding
 * run off the UI thread so returning from the shutter feels instantaneous.
 */
@CapacitorPlugin(
    name = "FastCapture",
    permissions = {
        @Permission(strings = { Manifest.permission.CAMERA }, alias = "camera")
    }
)
public class FastCapturePlugin extends Plugin {

    private static final long OLD_CAPTURE_MAX_AGE_MS = 60L * 60L * 1000L;
    private static final String PREFS_NAME = "fast_capture_state";
    private static final String KEY_FALLBACK_PHOTO_PATH = "fallback_system_photo_path";
    private ExecutorService ioExecutor;
    private File fallbackSystemPhotoFile;

    private SharedPreferences getStatePrefs() {
        return getContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    private void persistFallbackPhotoPath(String path) {
        if (path == null || path.trim().isEmpty()) {
            getStatePrefs().edit().remove(KEY_FALLBACK_PHOTO_PATH).apply();
        } else {
            getStatePrefs().edit().putString(KEY_FALLBACK_PHOTO_PATH, path).apply();
        }
    }

    private String consumePersistedFallbackPhotoPath() {
        SharedPreferences prefs = getStatePrefs();
        String path = prefs.getString(KEY_FALLBACK_PHOTO_PATH, null);
        if (path != null) {
            prefs.edit().remove(KEY_FALLBACK_PHOTO_PATH).apply();
        }
        return path;
    }

    @Override
    public void load() {
        super.load();
        ioExecutor = Executors.newSingleThreadExecutor();
    }

    @Override
    protected void handleOnDestroy() {
        if (ioExecutor != null) {
            ioExecutor.shutdownNow();
            ioExecutor = null;
        }
        super.handleOnDestroy();
    }

    private void cleanupOldCaptures() {
        try {
            File dir = new File(getContext().getCacheDir(), "captures");
            if (!dir.exists()) return;
            File[] files = dir.listFiles();
            if (files == null) return;
            long cutoff = System.currentTimeMillis() - OLD_CAPTURE_MAX_AGE_MS;
            for (File f : files) {
                if (f.isFile() && f.lastModified() < cutoff) {
                    // best effort cleanup
                    //noinspection ResultOfMethodCallIgnored
                    f.delete();
                }
            }
        } catch (Exception ignored) {
            // ignore cleanup errors
        }
    }

    @PluginMethod
    public void capturePhoto(PluginCall call) {
        if (getPermissionState("camera") != PermissionState.GRANTED) {
            requestPermissionForAlias("camera", call, "cameraPermsCallback");
            return;
        }
        launchInstantCamera(call);
    }

    @PermissionCallback
    private void cameraPermsCallback(PluginCall call) {
        if (getPermissionState("camera") == PermissionState.GRANTED) {
            launchInstantCamera(call);
        } else {
            call.reject("未授予相机权限");
        }
    }

    private void launchInstantCamera(PluginCall call) {
        cleanupOldCaptures();
        Intent intent = new Intent(getContext(), InstantCameraActivity.class);
        startActivityForResult(call, intent, "handleInstantCameraResult");
    }

    @ActivityCallback
    private void handleInstantCameraResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        int code = result.getResultCode();
        if (code == Activity.RESULT_CANCELED) {
            call.reject("USER_CANCELLED");
            return;
        }
        if (code == InstantCameraActivity.RESULT_FALLBACK_CAMERA) {
            launchSystemCameraFallback(call);
            return;
        }
        if (code != Activity.RESULT_OK || result.getData() == null) {
            call.reject("拍照失败，请重试");
            return;
        }
        String path = result.getData().getStringExtra(InstantCameraActivity.EXTRA_PHOTO_PATH);
        if (path == null || path.trim().isEmpty()) {
            call.reject("未获取到拍照文件");
            return;
        }
        float[] cropRect = result.getData().getFloatArrayExtra(InstantCameraActivity.EXTRA_CROP_RECT);
        float previewAspect = result.getData().getFloatExtra(InstantCameraActivity.EXTRA_PREVIEW_ASPECT, 0f);
        processFileAsync(call, new File(path), cropRect, previewAspect);
    }

    private void launchSystemCameraFallback(PluginCall call) {
        try {
            File dir = getContext().getExternalFilesDir(Environment.DIRECTORY_PICTURES);
            if (dir != null && !dir.exists()) {
                //noinspection ResultOfMethodCallIgnored
                dir.mkdirs();
            }
            if (dir == null) {
                call.reject("无法创建临时照片目录");
                return;
            }
            fallbackSystemPhotoFile = new File(dir, "sys_cap_" + System.currentTimeMillis() + ".jpg");
            persistFallbackPhotoPath(fallbackSystemPhotoFile.getAbsolutePath());
            Uri uri = FileProvider.getUriForFile(
                getContext(),
                getContext().getPackageName() + ".fileprovider",
                fallbackSystemPhotoFile
            );
            Intent intent = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
            intent.putExtra(MediaStore.EXTRA_OUTPUT, uri);
            intent.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivityForResult(call, intent, "handleSystemCameraResult");
        } catch (Exception ex) {
            if (fallbackSystemPhotoFile != null && fallbackSystemPhotoFile.exists()) {
                //noinspection ResultOfMethodCallIgnored
                fallbackSystemPhotoFile.delete();
            }
            fallbackSystemPhotoFile = null;
            persistFallbackPhotoPath(null);
            call.reject("无法启动相机：" + ex.getMessage());
        }
    }

    @ActivityCallback
    private void handleSystemCameraResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        File file = fallbackSystemPhotoFile;
        fallbackSystemPhotoFile = null;
        String persistedPath = consumePersistedFallbackPhotoPath();
        if (file == null && persistedPath != null && !persistedPath.trim().isEmpty()) {
            file = new File(persistedPath);
        }
        if (result.getResultCode() != Activity.RESULT_OK || file == null || !file.exists()) {
            if (file != null && file.exists()) {
                //noinspection ResultOfMethodCallIgnored
                file.delete();
            }
            call.reject("USER_CANCELLED");
            return;
        }
        processFileAsync(call, file, null, 0f);
    }

    @PluginMethod
    public void pickPhoto(PluginCall call) {
        cleanupOldCaptures();
        Intent pickIntent = new Intent(Intent.ACTION_GET_CONTENT);
        pickIntent.setType("image/*");
        pickIntent.addCategory(Intent.CATEGORY_OPENABLE);
        startActivityForResult(call, Intent.createChooser(pickIntent, "选择试卷图片"), "handleGalleryResult");
    }

    @ActivityCallback
    private void handleGalleryResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null || result.getData().getData() == null) {
            call.reject("USER_CANCELLED");
            return;
        }
        final Uri uri = result.getData().getData();
        final int maxSide = clampInt(call.getInt("maxSide", 1600), 640, 2400);
        final int quality = clampInt(call.getInt("quality", 82), 50, 95);

        ensureExecutor().execute(() -> {
            File tmp = null;
            try {
                File dir = new File(getContext().getCacheDir(), "captures");
                if (!dir.exists()) {
                    //noinspection ResultOfMethodCallIgnored
                    dir.mkdirs();
                }
                tmp = new File(dir, "pick_" + System.currentTimeMillis() + ".jpg");
                try (InputStream in = getContext().getContentResolver().openInputStream(uri);
                     FileOutputStream out = new FileOutputStream(tmp)) {
                    if (in == null) {
                        call.reject("无法读取所选图片");
                        return;
                    }
                    byte[] buf = new byte[16384];
                    int len;
                    while ((len = in.read(buf)) != -1) {
                        out.write(buf, 0, len);
                    }
                }
                String dataUrl = decodeResizeAndEncodeFile(tmp, maxSide, quality, null, 0f);
                JSObject ret = new JSObject();
                ret.put("dataUrl", dataUrl);
                ret.put("cropped", false);
                call.resolve(ret);
            } catch (Exception ex) {
                call.reject("图片处理失败：" + ex.getMessage());
            } finally {
                if (tmp != null && tmp.exists()) {
                    //noinspection ResultOfMethodCallIgnored
                    tmp.delete();
                }
            }
        });
    }

    private void processFileAsync(PluginCall call, File file, float[] cropRect, float previewAspect) {
        final int maxSide = clampInt(call.getInt("maxSide", 1600), 640, 2400);
        final int quality = clampInt(call.getInt("quality", 82), 50, 95);
        ensureExecutor().execute(() -> {
            try {
                String dataUrl = decodeResizeAndEncodeFile(file, maxSide, quality, cropRect, previewAspect);
                JSObject ret = new JSObject();
                ret.put("dataUrl", dataUrl);
                ret.put("cropped", cropRect != null && cropRect.length == 4);
                call.resolve(ret);
            } catch (Exception ex) {
                call.reject("图片处理失败：" + ex.getMessage());
            } finally {
                if (file.exists()) {
                    //noinspection ResultOfMethodCallIgnored
                    file.delete();
                }
            }
        });
    }

    private ExecutorService ensureExecutor() {
        if (ioExecutor == null || ioExecutor.isShutdown()) {
            ioExecutor = Executors.newSingleThreadExecutor();
        }
        return ioExecutor;
    }

    private static int clampInt(int v, int min, int max) {
        return Math.max(min, Math.min(max, v));
    }

    private static int computeInSampleSize(int width, int height, int reqMaxSide) {
        int largest = Math.max(width, height);
        int inSampleSize = 1;
        while ((largest / inSampleSize) > reqMaxSide * 2) {
            inSampleSize *= 2;
        }
        return Math.max(1, inSampleSize);
    }

    private static int readRotationDegrees(File file) {
        try {
            ExifInterface exif = new ExifInterface(file.getAbsolutePath());
            int orientation = exif.getAttributeInt(
                ExifInterface.TAG_ORIENTATION,
                ExifInterface.ORIENTATION_NORMAL
            );
            switch (orientation) {
                case ExifInterface.ORIENTATION_ROTATE_90:
                    return 90;
                case ExifInterface.ORIENTATION_ROTATE_180:
                    return 180;
                case ExifInterface.ORIENTATION_ROTATE_270:
                    return 270;
                default:
                    return 0;
            }
        } catch (Exception ignored) {
            return 0;
        }
    }

    private static String decodeResizeAndEncodeFile(
        File file,
        int maxSide,
        int quality,
        float[] cropRect,
        float previewAspect
    ) throws Exception {
        BitmapFactory.Options bounds = new BitmapFactory.Options();
        bounds.inJustDecodeBounds = true;
        BitmapFactory.decodeFile(file.getAbsolutePath(), bounds);
        if (bounds.outWidth <= 0 || bounds.outHeight <= 0) {
            throw new IllegalStateException("无效图片文件");
        }

        boolean hasCrop = cropRect != null && cropRect.length == 4;
        // Keep higher pre-crop resolution so cropped single questions stay razor sharp
        int effectiveMax = hasCrop ? Math.max(maxSide * 2, 2600) : maxSide;
        BitmapFactory.Options opts = new BitmapFactory.Options();
        opts.inSampleSize = computeInSampleSize(bounds.outWidth, bounds.outHeight, effectiveMax);
        opts.inPreferredConfig = Bitmap.Config.ARGB_8888;
        Bitmap decoded = BitmapFactory.decodeFile(file.getAbsolutePath(), opts);
        if (decoded == null) {
            throw new IllegalStateException("图片解码失败");
        }

        // 1. Apply EXIF rotation first so crop coordinates always match upright preview
        int rotation = readRotationDegrees(file);
        Bitmap upright = decoded;
        if (rotation != 0) {
            Matrix rotMatrix = new Matrix();
            rotMatrix.postRotate(rotation);
            Bitmap rotated = Bitmap.createBitmap(decoded, 0, 0, decoded.getWidth(), decoded.getHeight(), rotMatrix, true);
            if (rotated != decoded) {
                decoded.recycle();
            }
            upright = rotated;
        }

        // 2. Apply normalized crop rect using FILL_CENTER viewport mapping fallback
        Bitmap working = upright;
        if (hasCrop) {
            int bw = upright.getWidth();
            int bh = upright.getHeight();
            float visX = 0f;
            float visY = 0f;
            float visW = bw;
            float visH = bh;
            if (previewAspect > 0.05f && bh > 0) {
                float imgAspect = (float) bw / bh;
                if (Math.abs(imgAspect - previewAspect) > 0.02f) {
                    if (imgAspect > previewAspect) {
                        visW = bh * previewAspect;
                        visX = (bw - visW) / 2f;
                    } else {
                        visH = bw / previewAspect;
                        visY = (bh - visH) / 2f;
                    }
                }
            }
            float cl = Math.max(0f, Math.min(0.98f, cropRect[0]));
            float ct = Math.max(0f, Math.min(0.98f, cropRect[1]));
            float cr = Math.max(cl + 0.02f, Math.min(1f, cropRect[2]));
            float cb = Math.max(ct + 0.02f, Math.min(1f, cropRect[3]));

            int sx = Math.max(0, Math.min(bw - 1, Math.round(visX + cl * visW)));
            int sy = Math.max(0, Math.min(bh - 1, Math.round(visY + ct * visH)));
            int sw = Math.max(10, Math.min(bw - sx, Math.round((cr - cl) * visW)));
            int sh = Math.max(10, Math.min(bh - sy, Math.round((cb - ct) * visH)));

            Bitmap cropped = Bitmap.createBitmap(upright, sx, sy, sw, sh);
            if (cropped != upright) {
                upright.recycle();
            }
            working = cropped;
        }

        // 3. Scale down to maxSide only if needed
        int w = working.getWidth();
        int h = working.getHeight();
        float scale = Math.min(1f, (float) maxSide / Math.max(w, h));
        Bitmap finalBitmap = working;
        if (scale < 0.999f) {
            Matrix scaleMatrix = new Matrix();
            scaleMatrix.postScale(scale, scale);
            Bitmap scaled = Bitmap.createBitmap(working, 0, 0, w, h, scaleMatrix, true);
            if (scaled != working) {
                working.recycle();
            }
            finalBitmap = scaled;
        }

        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try {
            finalBitmap.compress(Bitmap.CompressFormat.JPEG, quality, baos);
        } finally {
            finalBitmap.recycle();
        }
        String b64 = Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP);
        return "data:image/jpeg;base64," + b64;
    }
}
