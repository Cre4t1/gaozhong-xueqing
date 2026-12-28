package com.gaozhong.xueqing;

import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.Display;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.SystemBarStyle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(NativePrintPlugin.class);
        registerPlugin(ShareFilePlugin.class);
        registerPlugin(FastCapturePlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(
            this,
            SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT),
            SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT)
        );
        enableHighRefreshRate();
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                if (getBridge() != null && getBridge().getWebView() != null) {
                    WebView webView = getBridge().getWebView();
                    webView.evaluateJavascript(
                        "(function(){ return window.__handleHardwareBack ? !!window.__handleHardwareBack() : false; })()",
                        value -> {
                            if (!"true".equals(value)) {
                                finish();
                            }
                        }
                    );
                } else {
                    finish();
                }
            }
        });
    }

    @Override
    public void onResume() {
        super.onResume();
        enableHighRefreshRate();
    }

    private void enableHighRefreshRate() {
        Window window = getWindow();
        if (window == null) return;

        Display display = Build.VERSION.SDK_INT >= Build.VERSION_CODES.R
            ? getDisplay()
            : window.getWindowManager().getDefaultDisplay();
        if (display == null) return;

        Display.Mode current = display.getMode();
        Display.Mode bestMode = current;
        float bestRate = current.getRefreshRate();

        for (Display.Mode mode : display.getSupportedModes()) {
            // Keep identical physical resolution while picking the highest refresh rate (90Hz / 120Hz / 144Hz)
            if (mode.getPhysicalWidth() == current.getPhysicalWidth()
                && mode.getPhysicalHeight() == current.getPhysicalHeight()
                && mode.getRefreshRate() > bestRate) {
                bestRate = mode.getRefreshRate();
                bestMode = mode;
            }
        }

        WindowManager.LayoutParams lp = window.getAttributes();
        lp.preferredDisplayModeId = bestMode.getModeId();
        lp.preferredRefreshRate = bestRate;
        window.setAttributes(lp);
    }
}
