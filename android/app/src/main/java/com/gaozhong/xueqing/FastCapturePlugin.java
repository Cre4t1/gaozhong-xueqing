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
        processFileAsync(call, new File(path));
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
        processFileAsync(call, file);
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
                String dataUrl = decodeResizeAndEncodeFile(tmp, maxSide, quality);
                JSObject ret = new JSObject();
                ret.put("dataUrl", dataUrl);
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

    private void processFileAsync(PluginCall call, File file) {
        final int maxSide = clampInt(call.getInt("maxSide", 1600), 640, 2400);
        final int quality = clampInt(call.getInt("quality", 82), 50, 95);
        ensureExecutor().execute(() -> {
            try {
                String dataUrl = decodeResizeAndEncodeFile(file, maxSide, quality);
                JSObject ret = new JSObject();
                ret.put("dataUrl", dataUrl);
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

    private static String decodeResizeAndEncodeFile(File file, int maxSide, int quality) throws Exception {
        BitmapFactory.Options bounds = new BitmapFactory.Options();
        bounds.inJustDecodeBounds = true;
        BitmapFactory.decodeFile(file.getAbsolutePath(), bounds);
        if (bounds.outWidth <= 0 || bounds.outHeight <= 0) {
            throw new IllegalStateException("无效图片文件");
        }

        BitmapFactory.Options opts = new BitmapFactory.Options();
        opts.inSampleSize = computeInSampleSize(bounds.outWidth, bounds.outHeight, maxSide);
        opts.inPreferredConfig = Bitmap.Config.ARGB_8888;
        Bitmap decoded = BitmapFactory.decodeFile(file.getAbsolutePath(), opts);
        if (decoded == null) {
            throw new IllegalStateException("图片解码失败");
        }

        int rotation = readRotationDegrees(file);
        int w = decoded.getWidth();
        int h = decoded.getHeight();
        float scale = Math.min(1f, (float) maxSide / Math.max(w, h));

        Bitmap finalBitmap = decoded;
        if (rotation != 0 || scale < 0.999f) {
            Matrix matrix = new Matrix();
            if (scale < 0.999f) {
                matrix.postScale(scale, scale);
            }
            if (rotation != 0) {
                matrix.postRotate(rotation);
            }
            Bitmap transformed = Bitmap.createBitmap(decoded, 0, 0, w, h, matrix, true);
            if (transformed != decoded) {
                decoded.recycle();
            }
            finalBitmap = transformed;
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
