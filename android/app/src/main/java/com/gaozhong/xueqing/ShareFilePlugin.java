package com.gaozhong.xueqing;

import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;

@CapacitorPlugin(name = "ShareFile")
public class ShareFilePlugin extends Plugin {
    private static final long MAX_BACKUP_AGE_MS = 60L * 60L * 1000L; // 1 hour

    private void cleanupOldBackups(File dir, String keepFilename) {
        File[] files = dir.listFiles();
        if (files == null) return;
        long now = System.currentTimeMillis();
        for (File f : files) {
            if (!f.isFile()) continue;
            if (keepFilename.equals(f.getName())) continue;
            if (now - f.lastModified() > MAX_BACKUP_AGE_MS || f.getName().endsWith(".zip")) {
                // Keep disk clean; older share intents should already have finished reading
                if (now - f.lastModified() > 5L * 60L * 1000L || !f.getName().endsWith(".zip")) {
                    //noinspection ResultOfMethodCallIgnored
                    f.delete();
                }
            }
        }
    }

    @PluginMethod
    public void shareBase64File(PluginCall call) {
        String filename = call.getString("filename", "backup.zip");
        String mimeType = call.getString("mimeType", "application/zip");
        String base64Data = call.getString("base64Data", "");

        if (base64Data == null || base64Data.isEmpty()) {
            call.reject("备份数据为空");
            return;
        }
        if (!"application/zip".equals(mimeType)) {
            mimeType = "application/zip";
        }

        try {
            // Sanitize filename to prevent path traversal
            String safeName = new File(filename).getName();
            if (!safeName.toLowerCase().endsWith(".zip")) {
                safeName = safeName + ".zip";
            }
            File dir = new File(getContext().getCacheDir(), "backups");
            if (!dir.exists() && !dir.mkdirs()) {
                call.reject("无法创建临时备份目录");
                return;
            }
            cleanupOldBackups(dir, safeName);

            File outFile = new File(dir, safeName);
            byte[] bytes;
            try {
                bytes = Base64.decode(base64Data, Base64.DEFAULT);
            } catch (IllegalArgumentException decodeErr) {
                call.reject("备份数据格式异常，无法解码");
                return;
            }

            try (FileOutputStream fos = new FileOutputStream(outFile)) {
                fos.write(bytes);
                fos.flush();
            }

            Uri uri = FileProvider.getUriForFile(
                getContext(),
                getContext().getPackageName() + ".fileprovider",
                outFile
            );

            Intent shareIntent = new Intent(Intent.ACTION_SEND);
            shareIntent.setType(mimeType);
            shareIntent.putExtra(Intent.EXTRA_STREAM, uri);
            shareIntent.putExtra(Intent.EXTRA_SUBJECT, safeName);
            shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);

            Intent chooser = Intent.createChooser(shareIntent, "导出备份文件");
            chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(chooser);

            JSObject ret = new JSObject();
            ret.put("shared", true);
            call.resolve(ret);
        } catch (Exception ex) {
            call.reject("分享备份失败：" + ex.getMessage());
        }
    }
}
