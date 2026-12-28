package com.gaozhong.xueqing;

import android.content.Context;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "NativePrint")
public class NativePrintPlugin extends Plugin {
    // Hold only the latest print WebView so GC does not destroy it mid-job; destroy on next job or plugin destroy
    private WebView activePrintWebView;

    private void destroyActiveWebView() {
        WebView old = activePrintWebView;
        activePrintWebView = null;
        if (old != null) {
            try {
                old.stopLoading();
                old.destroy();
            } catch (Exception ignored) {
                // ignore WebView teardown errors
            }
        }
    }

    @Override
    protected void handleOnDestroy() {
        if (getActivity() != null) {
            getActivity().runOnUiThread(this::destroyActiveWebView);
        } else {
            destroyActiveWebView();
        }
        super.handleOnDestroy();
    }

    @PluginMethod
    public void printHtml(PluginCall call) {
        String title = call.getString("title", "高中错题重做卷");
        String html = call.getString("html", "");
        if (html == null || html.trim().isEmpty()) {
            call.reject("打印内容为空");
            return;
        }

        // Rewrite Capacitor localhost asset URLs (and dynamic localUrl) to file:///android_asset/public/ for offline fonts
        String normalizedHtml = html
            .replace("https://localhost/", "file:///android_asset/public/")
            .replace("http://localhost/", "file:///android_asset/public/");
        if (getBridge() != null && getBridge().getLocalUrl() != null && !getBridge().getLocalUrl().isEmpty()) {
            String base = getBridge().getLocalUrl();
            if (!base.endsWith("/")) base = base + "/";
            normalizedHtml = normalizedHtml.replace(base, "file:///android_asset/public/");
        }

        final String finalHtml = normalizedHtml;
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
}
