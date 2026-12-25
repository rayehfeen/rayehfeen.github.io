package app.mawqaf.station;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.print.PrintManager;
import android.util.Base64;
import android.util.Log;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.MimeTypeMap;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Scanner;

/** Shows the station that is packed inside the app, or the newer copy of it that Renewal downloaded. Every other address opens in the phone's own browser. */
public final class MainActivity extends Activity {
    // Google keeps this name for files inside an app, so it can never be a real website.
    private static final String HOST = "appassets.androidplatform.net";
    private static final String START = "https://" + HOST + "/app/";
    private static final int PICK = 1;
    private static final int SAVE = 2;
    private static final int ASK = 3;
    private static final long MINUTE = 60_000;
    /** A downloaded copy has this long to say it opened. */
    private static final long PATIENCE = 25_000;

    private WebView web;
    private ValueCallback<Uri[]> picking;
    private byte[] saving;
    private Renewal pages;
    private final Handler later = new Handler(Looper.getMainLooper());
    private final Runnable giveUp = () -> { pages.refuse(); web.clearCache(false); web.reload(); };
    private volatile String waiting = "";
    private long askedAt = -61 * MINUTE;
    private long leftAt;

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        FrameLayout box = new FrameLayout(this);
        box.setBackgroundColor(Color.BLACK);
        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        box.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(box);
        if (Build.VERSION.SDK_INT >= 30) keepClearOfBars(box);
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBack);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportMultipleWindows(false);
        pages = new Renewal(new File(getFilesDir(), "pages"), packedList());
        choosePages();
        web.addJavascriptInterface(new Phone(), "StationPhone");
        web.setWebViewClient(new Pages());
        web.setWebChromeClient(new Picker());
        if (saved == null || web.restoreState(saved) == null) web.loadUrl(START + wanted(getIntent()));
    }

    /** Newer phones draw apps under the clock and the bottom bar. This keeps the station between them, and above the keyboard. */
    @SuppressWarnings("deprecation")
    private void keepClearOfBars(View box) {
        if (Build.VERSION.SDK_INT < 35) getWindow().setDecorFitsSystemWindows(false); // from 35 on it is always so
        box.setOnApplyWindowInsetsListener((v, all) -> {
            Insets in = all.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            v.setPadding(in.left, in.top, in.right, in.bottom);
            return WindowInsets.CONSUMED;
        });
    }

    private static String wanted(Intent intent) {
        String id = intent == null ? null : intent.getStringExtra("id");
        return Served.isId(id) ? "#/check/" + id : "";
    }

    @Override protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        String to = wanted(intent);
        if (!to.isEmpty()) web.loadUrl(START + to);
    }

    private String packedList() {
        try (InputStream in = getAssets().open("phone.txt"); Scanner all = new Scanner(in, "UTF-8")) { return all.useDelimiter("\\A").next(); } catch (IOException | RuntimeException e) { return ""; }
    }

    /** The newest whole copy takes over here, and only here, so a page never mixes two. */
    private void choosePages() {
        later.removeCallbacks(giveUp);
        waiting = "";
        pages.open();
        if (pages.renewed()) later.postDelayed(giveUp, PATIENCE);
    }

    private void showNewest() { choosePages(); web.clearCache(false); web.reload(); }

    @Override protected void onStart() {
        super.onStart();
        long now = SystemClock.elapsedRealtime();
        // Someone who comes back after a while gets the new copy without being asked.
        if (leftAt > 0 && now - leftAt > 20 * MINUTE && !pages.ready().isEmpty()) showNewest();
        if (now - askedAt > 60 * MINUTE) { askedAt = now; lookForNewer(); }
    }

    @Override protected void onStop() { super.onStop(); leftAt = SystemClock.elapsedRealtime(); later.removeCallbacks(giveUp); }

    private void lookForNewer() {
        String site = getString(R.string.site);
        if (site.isEmpty()) return;
        new Thread(() -> {
            String found = pages.check((path) -> read(site + "/" + path));
            if (found.isEmpty()) return;
            runOnUiThread(() -> {
                if (isDestroyed()) return;
                waiting = found;
                web.evaluateJavascript("globalThis.stationRenewed?.('" + found + "')", null);
            });
        }, "renewal").start();
    }

    /** Says nothing about the phone or its owner: only which file it wants. */
    private static InputStream read(String address) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(address).openConnection();
        c.setInstanceFollowRedirects(false);
        c.setConnectTimeout(15_000);
        c.setReadTimeout(20_000);
        c.setUseCaches(false);
        c.setRequestProperty("User-Agent", "station");
        if (c.getResponseCode() == 200) return c.getInputStream();
        c.disconnect();
        throw new IOException("the site did not answer");
    }

    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

    @Override protected void onDestroy() {
        later.removeCallbacksAndMessages(null);
        ((ViewGroup) web.getParent()).removeView(web);
        web.destroy();
        super.onDestroy();
    }

    private void goBack() { if (web.canGoBack()) web.goBack(); else finish(); }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { goBack(); }

    private boolean open(Intent intent) {
        try { startActivity(intent); return true; } catch (ActivityNotFoundException | SecurityException e) { return false; }
    }

    private void say(int text) { Toast.makeText(this, text, Toast.LENGTH_SHORT).show(); }

    /** Answers the page's requests with the app's own files, lets it read today's lists on our own site, and refuses everything else. */
    private final class Pages extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri u = request.getUrl();
            if (!"https".equals(u.getScheme()) && !"http".equals(u.getScheme())) return null;
            if (Served.isList(getString(R.string.site), u.toString())) return null;
            String file = HOST.equals(u.getHost()) ? Served.file(u.getPath()) : null;
            Map<String, String> headers = new HashMap<>();
            headers.put("Cache-Control", "no-cache");
            headers.put("X-Content-Type-Options", "nosniff");
            if (file != null) {
                try {
                    File newer = pages.find(file.substring(4));
                    InputStream body = newer == null ? getAssets().open(file) : new FileInputStream(newer);
                    String type = Served.type(file);
                    return new WebResourceResponse(type, Served.isText(type) ? "utf-8" : null, 200, "OK", headers, body);
                } catch (IOException e) { /* there is no such file: answered below */ }
            }
            // Without this, a missing page is black writing on our black background.
            String say = request.isForMainFrame() ? "<body style='background:#0B6E6D;color:#fff;font:1.3rem/1.7 sans-serif;padding:2rem' dir=auto>" + getString(R.string.broken) : "";
            return new WebResourceResponse(say.isEmpty() ? "text/plain" : "text/html", "utf-8", 404, "Not Found", headers, new ByteArrayInputStream(say.getBytes(StandardCharsets.UTF_8)));
        }

        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri u = request.getUrl();
            if (HOST.equals(u.getHost())) return false;
            String scheme = String.valueOf(u.getScheme());
            if (scheme.equals("https") || scheme.equals("http") || scheme.equals("mailto")) {
                if (!open(new Intent(scheme.equals("mailto") ? Intent.ACTION_SENDTO : Intent.ACTION_VIEW, u))) say(R.string.no_app);
            }
            return true;
        }

        @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            // The phone took the page's memory back. Answers are saved as they are given, so start again.
            recreate();
            return true;
        }
    }

    /** Lets the student choose the CV or the saved copy from the phone. */
    private final class Picker extends WebChromeClient {
        @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> done, FileChooserParams params) {
            if (picking != null) picking.onReceiveValue(null);
            picking = done;
            Intent pick = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
            List<String> types = new ArrayList<>();
            for (String group : params.getAcceptTypes()) {
                for (String t : group.split(",")) {
                    String want = t.trim();
                    if (want.startsWith(".")) want = MimeTypeMap.getSingleton().getMimeTypeFromExtension(want.substring(1));
                    if (want != null && want.contains("/") && !types.contains(want)) types.add(want);
                }
            }
            if (!types.isEmpty()) pick.putExtra(Intent.EXTRA_MIME_TYPES, types.toArray(new String[0]));
            try { startActivityForResult(pick, PICK); } catch (ActivityNotFoundException e) { picking = null; say(R.string.no_app); return false; }
            return true;
        }
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        if (request == PICK && picking != null) {
            picking.onReceiveValue(uri == null ? null : new Uri[] {uri});
            picking = null;
        } else if (request == SAVE && saving != null) {
            if (uri != null) write(uri, saving);
            saving = null;
        }
    }

    private void write(Uri uri, byte[] data) {
        try (OutputStream out = getContentResolver().openOutputStream(uri)) {
            if (out == null) throw new IOException("closed");
            out.write(data);
            say(R.string.saved);
        } catch (IOException | SecurityException e) {
            Log.w("station", "save", e);
            say(R.string.not_saved);
        }
    }

    private void give(String name, String type, byte[] data) {
        if ("text/calendar".equals(type)) {
            try {
                if (open(new Intent(Intent.ACTION_VIEW).setDataAndType(Files.lend(this, name, data), type).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION))) return;
            } catch (IOException e) { Log.w("station", "calendar", e); }
        }
        saving = data;
        Intent save = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(type).putExtra(Intent.EXTRA_TITLE, Served.safeName(name));
        try { startActivityForResult(save, SAVE); } catch (ActivityNotFoundException e) { saving = null; say(R.string.not_saved); }
    }

    private String mayRemind() { return getSystemService(NotificationManager.class).areNotificationsEnabled() ? "granted" : "default"; }

    private void answer() { web.evaluateJavascript("globalThis.stationAnswer?.('" + mayRemind() + "')", null); }

    @Override public void onRequestPermissionsResult(int request, String[] names, int[] results) {
        super.onRequestPermissionsResult(request, names, results);
        if (request == ASK) answer();
    }

    /** What the page may ask of the phone. public/js/ui/device.js is the other side. */
    private final class Phone {
        @JavascriptInterface public void file(String name, String type, String base64) {
            byte[] data = Base64.decode(base64, Base64.DEFAULT);
            runOnUiThread(() -> give(name, type, data));
        }

        @JavascriptInterface public void print(String name) {
            runOnUiThread(() -> getSystemService(PrintManager.class).print(name, web.createPrintDocumentAdapter(name), null));
        }

        @JavascriptInterface public String notifyState() { return mayRemind(); }

        @JavascriptInterface public void askToNotify() {
            runOnUiThread(() -> {
                if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[] {Manifest.permission.POST_NOTIFICATIONS}, ASK);
                else answer();
            });
        }

        @JavascriptInterface public void started() { later.removeCallbacks(giveUp); pages.started(); }

        @JavascriptInterface public String renewed() { return waiting; }

        @JavascriptInterface public void renew() { runOnUiThread(MainActivity.this::showNewest); }

        @JavascriptInterface public void remind(String json) { Reminders.keep(MainActivity.this, json); }
    }
}
