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
    // Hold reference while print job is active so GC does not destroy it prematurely
    private WebView activePrintWebView;

    @PluginMethod
    public void printHtml(PluginCall call) {
        String title = call.getString("title", "高中错题重做卷");
        String html = call.getString("html", "");
        if (html == null || html.trim().isEmpty()) {
            call.reject("打印内容为空");
            return;
        }

        // Rewrite Capacitor localhost asset URLs to local file:///android_asset/public/ so fonts load offline
        String normalizedHtml = html
            .replace("https://localhost/", "file:///android_asset/public/")
            .replace("http://localhost/", "file:///android_asset/public/");

        getActivity().runOnUiThread(() -> {
            try {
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
                            call.reject("调起打印失败：" + ex.getMessage());
                        }
                    }
                });

                activePrintWebView = webView;
                webView.loadDataWithBaseURL("file:///android_asset/public/", normalizedHtml, "text/html", "UTF-8", null);
            } catch (Exception ex) {
                call.reject("创建打印视图失败：" + ex.getMessage());
            }
        });
    }
}
