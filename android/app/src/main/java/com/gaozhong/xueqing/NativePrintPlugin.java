package com.gaozhong.xueqing;

import android.content.Context;
import android.content.Intent;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.PaintFlagsDrawFilter;
import android.graphics.pdf.PdfDocument;
import android.net.Uri;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;

@CapacitorPlugin(name = "NativePrint")
public class NativePrintPlugin extends Plugin {
    private static final int A4_PT_WIDTH = 595;
    private static final int A4_PT_HEIGHT = 842;
    private static final int A4_PX_WIDTH = 2382;  // 794 * 3 (288 DPI crisp text & math)
    private static final int A4_PX_HEIGHT = 3369; // 1123 * 3 (288 DPI crisp text & math)
    private static final long MAX_EXPORT_AGE_MS = 5L * 60L * 1000L; // 5 minutes

    // Hold only the latest print WebView so GC does not destroy it mid-job; destroy on next job or plugin destroy
    private WebView activePrintWebView;
    private WebView activePdfWebView;

    private void destroyWebView(WebView target) {
        if (target == null) return;
        try {
            if (target.getParent() instanceof ViewGroup) {
                ((ViewGroup) target.getParent()).removeView(target);
            }
            target.stopLoading();
            target.destroy();
        } catch (Exception ignored) {
            // ignore WebView teardown errors
        }
    }

    private void destroyActiveWebView() {
        WebView old = activePrintWebView;
        activePrintWebView = null;
        destroyWebView(old);
    }

    private void destroyActivePdfWebView() {
        WebView old = activePdfWebView;
        activePdfWebView = null;
        destroyWebView(old);
    }

    @Override
    protected void handleOnDestroy() {
        if (getActivity() != null) {
            getActivity().runOnUiThread(() -> {
                destroyActiveWebView();
                destroyActivePdfWebView();
            });
        } else {
            destroyActiveWebView();
            destroyActivePdfWebView();
        }
        super.handleOnDestroy();
    }

    private String normalizeLocalAssetUrls(String html) {
        String normalized = html
            .replace("https://localhost/", "file:///android_asset/public/")
            .replace("http://localhost/", "file:///android_asset/public/")
            .replace("url(\"./KaTeX_", "url(\"file:///android_asset/public/assets/KaTeX_")
            .replace("url(./KaTeX_", "url(file:///android_asset/public/assets/KaTeX_")
            .replace("url(\"/assets/", "url(\"file:///android_asset/public/assets/")
            .replace("url(/assets/", "url(file:///android_asset/public/assets/");
        if (getBridge() != null && getBridge().getLocalUrl() != null && !getBridge().getLocalUrl().isEmpty()) {
            String base = getBridge().getLocalUrl();
            if (!base.endsWith("/")) base = base + "/";
            normalized = normalized.replace(base, "file:///android_asset/public/");
        }
        return normalized;
    }

    private void cleanupOldExports(File dir, String keepFilename) {
        File[] files = dir.listFiles();
        if (files == null) return;
        long now = System.currentTimeMillis();
        for (File f : files) {
            if (!f.isFile() || keepFilename.equals(f.getName())) continue;
            if (!f.getName().toLowerCase().endsWith(".pdf") || now - f.lastModified() > MAX_EXPORT_AGE_MS) {
                //noinspection ResultOfMethodCallIgnored
                f.delete();
            }
        }
    }

    @PluginMethod
    public void printHtml(PluginCall call) {
        String title = call.getString("title", "高中错题重做卷");
        String html = call.getString("html", "");
        if (html == null || html.trim().isEmpty()) {
            call.reject("打印内容为空");
            return;
        }

        final String finalHtml = normalizeLocalAssetUrls(html);
        getActivity().runOnUiThread(() -> {
            try {
                destroyActiveWebView();

                WebView webView = new WebView(getContext());
                webView.getSettings().setJavaScriptEnabled(false);
                webView.getSettings().setAllowFileAccess(true);
                webView.getSettings().setAllowFileAccessFromFileURLs(true);
                webView.getSettings().setDefaultTextEncodingName("UTF-8");

                webView.setWebViewClient(new WebViewClient() {
                    private boolean started = false;

                    @Override
                    public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                        return true;
                    }

                    @Override
                    public void onPageFinished(WebView view, String url) {
                        if (started) return;
                        started = true;
                        try {
                            PrintManager printManager = (PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
                            if (printManager == null) {
                                destroyActiveWebView();
                                call.reject("当前设备不支持系统打印服务");
                                return;
                            }
                            PrintDocumentAdapter adapter = view.createPrintDocumentAdapter(title);
                            PrintAttributes attrs = new PrintAttributes.Builder()
                                .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                                .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                                .build();
                            printManager.print(title, adapter, attrs);
                            JSObject ret = new JSObject();
                            ret.put("started", true);
                            call.resolve(ret);
                        } catch (Exception ex) {
                            destroyActiveWebView();
                            call.reject("调起打印失败：" + ex.getMessage());
                        }
                    }
                });

                activePrintWebView = webView;
                webView.loadDataWithBaseURL("file:///android_asset/public/", finalHtml, "text/html", "UTF-8", null);
            } catch (Exception ex) {
                destroyActiveWebView();
                call.reject("创建打印视图失败：" + ex.getMessage());
            }
        });
    }

    @PluginMethod
    public void exportAndSharePdf(PluginCall call) {
        String filename = call.getString("filename", "错题重做卷.pdf");
        JSArray pagesArray = call.getArray("pages");
        if (pagesArray == null || pagesArray.length() == 0) {
            call.reject("PDF 页面内容为空");
            return;
        }

        final List<String> pages = new ArrayList<>();
        try {
            for (int i = 0; i < pagesArray.length(); i++) {
                String p = pagesArray.getString(i);
                if (p != null && !p.trim().isEmpty()) {
                    pages.add(normalizeLocalAssetUrls(p));
                }
            }
        } catch (Exception ex) {
            call.reject("解析 PDF 页面失败：" + ex.getMessage());
            return;
        }
        if (pages.isEmpty()) {
            call.reject("PDF 页面内容为空");
            return;
        }

        String rawName = new File(filename == null ? "错题重做卷.pdf" : filename).getName().trim();
        if (rawName.isEmpty()) rawName = "错题重做卷.pdf";
        if (!rawName.toLowerCase().endsWith(".pdf")) rawName = rawName + ".pdf";
        final String safeName = rawName;

        getActivity().runOnUiThread(() -> {
            PdfDocument document = new PdfDocument();
            try {
                destroyActivePdfWebView();

                File dir = new File(getContext().getCacheDir(), "exports");
                if (!dir.exists() && !dir.mkdirs()) {
                    document.close();
                    call.reject("无法创建临时 PDF 目录");
                    return;
                }
                cleanupOldExports(dir, safeName);

                WebView webView = new WebView(getContext());
                webView.getSettings().setJavaScriptEnabled(false);
                webView.getSettings().setAllowFileAccess(true);
                webView.getSettings().setAllowFileAccessFromFileURLs(true);
                webView.getSettings().setDefaultTextEncodingName("UTF-8");
                webView.getSettings().setUseWideViewPort(false);
                webView.getSettings().setLoadWithOverviewMode(false);
                webView.setInitialScale(100);
                webView.setBackgroundColor(0xFFFFFFFF);
                // Keep fully opaque offscreen so Chromium never downsamples through an alpha compositing layer
                webView.setAlpha(1.0f);
                webView.setTranslationX(-20000f);
                webView.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS);

                ViewGroup decor = (ViewGroup) getActivity().getWindow().getDecorView();
                decor.addView(webView, new FrameLayout.LayoutParams(A4_PX_WIDTH, A4_PX_HEIGHT));
                webView.measure(
                    View.MeasureSpec.makeMeasureSpec(A4_PX_WIDTH, View.MeasureSpec.EXACTLY),
                    View.MeasureSpec.makeMeasureSpec(A4_PX_HEIGHT, View.MeasureSpec.EXACTLY)
                );
                webView.layout(0, 0, A4_PX_WIDTH, A4_PX_HEIGHT);

                activePdfWebView = webView;
                final int totalPages = pages.size();
                final int[] pageIndex = { 0 };
                final AtomicBoolean finished = new AtomicBoolean(false);
                final AtomicBoolean[] pageDrawn = new AtomicBoolean[totalPages];
                for (int i = 0; i < totalPages; i++) {
                    pageDrawn[i] = new AtomicBoolean(false);
                }

                final Runnable[] loadNextRef = new Runnable[1];

                final Runnable finalizeAndShare = () -> {
                    if (!finished.compareAndSet(false, true)) return;
                    try {
                        destroyActivePdfWebView();
                        File outFile = new File(dir, safeName);
                        try (FileOutputStream fos = new FileOutputStream(outFile)) {
                            document.writeTo(fos);
                            fos.flush();
                        }
                        document.close();

                        Uri uri = FileProvider.getUriForFile(
                            getContext(),
                            getContext().getPackageName() + ".fileprovider",
                            outFile
                        );
                        Intent shareIntent = new Intent(Intent.ACTION_SEND);
                        shareIntent.setType("application/pdf");
                        shareIntent.putExtra(Intent.EXTRA_STREAM, uri);
                        shareIntent.putExtra(Intent.EXTRA_SUBJECT, safeName);
                        shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);

                        Intent chooser = Intent.createChooser(shareIntent, "分享 A4 错题卷 PDF");
                        chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        getContext().startActivity(chooser);

                        JSObject ret = new JSObject();
                        ret.put("shared", true);
                        ret.put("filename", safeName);
                        ret.put("pageCount", totalPages);
                        call.resolve(ret);
                    } catch (Exception ex) {
                        try {
                            document.close();
                        } catch (Exception ignored) {
                            // ignore
                        }
                        call.reject("生成或分享 PDF 失败：" + ex.getMessage());
                    }
                };

                final java.util.function.IntConsumer captureCurrentPage = (idx) -> {
                    if (finished.get() || !pageDrawn[idx].compareAndSet(false, true)) return;
                    try {
                        webView.measure(
                            View.MeasureSpec.makeMeasureSpec(A4_PX_WIDTH, View.MeasureSpec.EXACTLY),
                            View.MeasureSpec.makeMeasureSpec(A4_PX_HEIGHT, View.MeasureSpec.EXACTLY)
                        );
                        webView.layout(0, 0, A4_PX_WIDTH, A4_PX_HEIGHT);

                        PdfDocument.PageInfo pageInfo = new PdfDocument.PageInfo.Builder(
                            A4_PT_WIDTH, A4_PT_HEIGHT, idx + 1
                        ).create();
                        PdfDocument.Page pdfPage = document.startPage(pageInfo);
                        Canvas canvas = pdfPage.getCanvas();
                        canvas.setDrawFilter(new PaintFlagsDrawFilter(
                            0,
                            Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG
                        ));
                        canvas.drawColor(0xFFFFFFFF);
                        canvas.save();
                        canvas.scale((float) A4_PT_WIDTH / A4_PX_WIDTH, (float) A4_PT_HEIGHT / A4_PX_HEIGHT);
                        webView.draw(canvas);
                        canvas.restore();
                        document.finishPage(pdfPage);

                        pageIndex[0] = idx + 1;
                        if (pageIndex[0] >= totalPages) {
                            finalizeAndShare.run();
                        } else {
                            loadNextRef[0].run();
                        }
                    } catch (Exception ex) {
                        if (finished.compareAndSet(false, true)) {
                            destroyActivePdfWebView();
                            try {
                                document.close();
                            } catch (Exception ignored) {
                                // ignore
                            }
                            call.reject("渲染 PDF 第 " + (idx + 1) + " 页失败：" + ex.getMessage());
                        }
                    }
                };

                webView.setWebViewClient(new WebViewClient() {
                    @Override
                    public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                        return true;
                    }

                    @Override
                    public void onPageFinished(WebView view, String url) {
                        final int idx = pageIndex[0];
                        if (finished.get() || idx >= totalPages) return;
                        try {
                            view.postVisualStateCallback(idx + 1L, new WebView.VisualStateCallback() {
                                @Override
                                public void onComplete(long requestId) {
                                    view.postDelayed(() -> captureCurrentPage.accept(idx), 140L);
                                }
                            });
                        } catch (Exception ignored) {
                            // fallback timer below handles capture
                        }
                        view.postDelayed(() -> captureCurrentPage.accept(idx), 480L);
                    }
                });

                loadNextRef[0] = () -> {
                    if (finished.get()) return;
                    int idx = pageIndex[0];
                    webView.loadDataWithBaseURL(
                        "file:///android_asset/public/",
                        pages.get(idx),
                        "text/html",
                        "UTF-8",
                        null
                    );
                };

                loadNextRef[0].run();
            } catch (Exception ex) {
                destroyActivePdfWebView();
                try {
                    document.close();
                } catch (Exception ignored) {
                    // ignore
                }
                call.reject("创建 PDF 导出视图失败：" + ex.getMessage());
            }
        });
    }
}
