package com.alexking.skillrpg;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Build;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;

import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import androidx.webkit.JavaScriptReplyProxy;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import org.json.JSONObject;

import androidx.webkit.WebViewAssetLoader;

public class MainActivity extends Activity {
    private WebView webView;
    private static final int IMPORT_SAVE = 701;
    private static final int EXPORT_SAVE = 702;
    private static final int MAX_SAVE_BYTES = 4_000_000;
    private JavaScriptReplyProxy pendingReply;
    private String pendingExport;
    private boolean checkingBack;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.BLACK);
        getWindow().setNavigationBarColor(Color.BLACK);

        WebViewAssetLoader assetLoader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMediaPlaybackRequiresUserGesture(false);

        webView.setBackgroundColor(Color.BLACK);
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return assetLoader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("appassets.androidplatform.net".equals(uri.getHost())) return false;
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (Exception ignored) {
                }
                return true;
            }
        });

        webView.setWebChromeClient(new WebChromeClient());
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(webView, "skillRpgFiles",
                    Collections.singleton("https://appassets.androidplatform.net"),
                    (view, message, origin, isMainFrame, reply) -> {
                        if (!isMainFrame || pendingReply != null) return;
                        try {
                            JSONObject request = new JSONObject(message.getData());
                            String action = request.getString("action");
                            Intent intent;
                            int code;
                            if ("export".equals(action)) {
                                String data = request.getString("text");
                                if (data.getBytes(StandardCharsets.UTF_8).length > MAX_SAVE_BYTES)
                                    throw new IllegalArgumentException("size");
                                pendingExport = data;
                                intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                                intent.setType("application/json");
                                intent.putExtra(Intent.EXTRA_TITLE, "skill-rpg-save.json");
                                code = EXPORT_SAVE;
                            } else if ("import".equals(action)) {
                                intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                                intent.setType("*/*");
                                code = IMPORT_SAVE;
                            } else return;
                            intent.addCategory(Intent.CATEGORY_OPENABLE);
                            pendingReply = reply;
                            startActivityForResult(intent, code);
                        } catch (Exception error) {
                            pendingExport = null;
                            pendingReply = null;
                            sendFileResult(reply, null, "Не удалось открыть файловый менеджер.");
                        }
                    });
        }

        setContentView(webView);
        webView.clearCache(true); // Resource cache only; saved progress in DOM storage is retained.
        webView.loadUrl("https://appassets.androidplatform.net/assets/www/index.html?v=visual-test-3");
        enterImmersiveMode();
    }

    private void enterImmersiveMode() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                controller.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                controller.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) enterImmersiveMode();
    }

    private void sendFileResult(JavaScriptReplyProxy reply, String text, String message) {
        if (reply == null) return;
        try {
            JSONObject result = new JSONObject();
            if (text != null) result.put("text", text);
            result.put("message", message);
            reply.postMessage(result.toString());
        } catch (Exception ignored) {
            // The WebView may have been destroyed while the picker was open.
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != IMPORT_SAVE && requestCode != EXPORT_SAVE) return;
        JavaScriptReplyProxy reply = pendingReply;
        String exported = pendingExport;
        pendingReply = null;
        pendingExport = null;
        if (resultCode != RESULT_OK || data == null || data.getData() == null) {
            sendFileResult(reply, null, "Операция отменена.");
            return;
        }
        try {
            Uri uri = data.getData();
            if (requestCode == EXPORT_SAVE && exported != null) {
                try (OutputStream stream = getContentResolver().openOutputStream(uri, "wt")) {
                    if (stream == null) throw new IllegalStateException("stream");
                    stream.write(exported.getBytes(StandardCharsets.UTF_8));
                }
                sendFileResult(reply, null, "Файл сохранён.");
            } else if (requestCode == IMPORT_SAVE) {
                try (InputStream stream = getContentResolver().openInputStream(uri);
                     ByteArrayOutputStream buffer = new ByteArrayOutputStream()) {
                    if (stream == null) throw new IllegalStateException("stream");
                    byte[] chunk = new byte[8192];
                    int count;
                    while ((count = stream.read(chunk)) != -1) {
                        if (buffer.size() + count > MAX_SAVE_BYTES)
                            throw new IllegalArgumentException("size");
                        buffer.write(chunk, 0, count);
                    }
                    sendFileResult(reply, buffer.toString("UTF-8"), "Файл прочитан. Нажми «Импортировать».");
                }
            }
        } catch (Exception error) {
            sendFileResult(reply, null, "Не удалось прочитать или записать файл.");
        }
    }

    @Override
    public void onBackPressed() {
        if (checkingBack) return;
        if (webView == null) {
            super.onBackPressed();
            return;
        }
        checkingBack = true;
        webView.evaluateJavascript(
                "typeof window.skillRpgCanExit === 'function' ? window.skillRpgCanExit() : true",
                result -> {
                    if (isFinishing() || isDestroyed()) return;
                    if ("true".equals(result)) {
                        checkingBack = false;
                        navigateBack();
                        return;
                    }
                    new AlertDialog.Builder(this)
                            .setTitle("Прогресс может быть не сохранён")
                            .setMessage("Вернись в игру, чтобы повторить сохранение или экспортировать прогресс.")
                            .setNegativeButton("Остаться", (dialog, which) -> {})
                            .setPositiveButton("Выйти всё равно", (dialog, which) -> navigateBack())
                            .setOnDismissListener(dialog -> checkingBack = false)
                            .show();
                });
    }

    private void navigateBack() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
