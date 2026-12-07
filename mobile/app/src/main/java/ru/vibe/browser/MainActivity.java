package ru.vibe.browser;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.content.Context;
import android.webkit.CookieManager;
import android.webkit.SafeBrowsingResponse;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import java.net.URLEncoder;
import java.util.ArrayList;
import java.util.List;

public class MainActivity extends Activity {
    private static final int BG = Color.rgb(9, 11, 20);
    private static final int PANEL = Color.rgb(23, 26, 42);
    private static final int TEXT = Color.rgb(245, 246, 255);
    private static final int MUTED = Color.rgb(155, 162, 187);
    private static final int RED = Color.rgb(255, 49, 87);

    private LinearLayout root;
    private EditText address;
    private FrameLayout webHost;
    private TextView title;
    private TextView tabCount;
    private final List<WebView> tabs = new ArrayList<>();
    private int active = -1;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(BG);
        getWindow().setNavigationBarColor(BG);
        buildUi();
        addTab(null);
    }

    private GradientDrawable rounded(int color, int radius, int stroke) {
        GradientDrawable d = new GradientDrawable();
        d.setColor(color);
        d.setCornerRadius(radius);
        if (stroke != 0) d.setStroke(1, stroke);
        return d;
    }

    private TextView label(String value, int size, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setText(value);
        t.setTextSize(size);
        t.setTextColor(color);
        if (bold) t.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        t.setGravity(Gravity.CENTER);
        return t;
    }

    private Button button(String text) {
        Button b = new Button(this);
        b.setText(text);
        b.setTextSize(17);
        b.setTextColor(TEXT);
        b.setAllCaps(false);
        b.setPadding(0, 0, 0, 0);
        b.setMinWidth(0);
        b.setMinimumWidth(0);
        b.setBackground(rounded(Color.rgb(38, 42, 62), 22, Color.rgb(54, 59, 82)));
        return b;
    }

    private void buildUi() {
        root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(BG);
        root.setFitsSystemWindows(true);
        setContentView(root);

        LinearLayout brandRow = new LinearLayout(this);
        brandRow.setGravity(Gravity.CENTER_VERTICAL);
        brandRow.setPadding(dp(16), dp(8), dp(16), dp(8));
        TextView logo = label("V", 24, Color.WHITE, true);
        logo.setBackground(rounded(RED, dp(12), Color.rgb(255, 135, 156)));
        brandRow.addView(logo, new LinearLayout.LayoutParams(dp(38), dp(38)));
        TextView name = label("  VibeBrowser", 19, TEXT, true);
        name.setGravity(Gravity.CENTER_VERTICAL);
        brandRow.addView(name, new LinearLayout.LayoutParams(0, dp(44), 1));
        tabCount = label("1", 14, TEXT, true);
        tabCount.setBackground(rounded(PANEL, dp(18), Color.rgb(55, 59, 80)));
        brandRow.addView(tabCount, new LinearLayout.LayoutParams(dp(38), dp(36)));
        root.addView(brandRow);

        LinearLayout addressRow = new LinearLayout(this);
        addressRow.setGravity(Gravity.CENTER_VERTICAL);
        addressRow.setPadding(dp(12), dp(5), dp(12), dp(8));
        address = new EditText(this);
        address.setSingleLine(true);
        address.setTextSize(14);
        address.setTextColor(TEXT);
        address.setHintTextColor(MUTED);
        address.setHint("Поиск или адрес сайта");
        address.setImeOptions(EditorInfo.IME_ACTION_GO);
        address.setInputType(android.text.InputType.TYPE_CLASS_TEXT | android.text.InputType.TYPE_TEXT_VARIATION_URI);
        address.setPadding(dp(13), 0, dp(8), 0);
        address.setBackground(rounded(PANEL, dp(13), Color.rgb(65, 53, 69)));
        addressRow.addView(address, new LinearLayout.LayoutParams(0, dp(46), 1));
        Button go = button("➜");
        LinearLayout.LayoutParams goLp = new LinearLayout.LayoutParams(dp(48), dp(46));
        goLp.leftMargin = dp(8);
        addressRow.addView(go, goLp);
        go.setOnClickListener(v -> navigateFromAddress());
        address.setOnEditorActionListener((v, action, event) -> {
            if (action == EditorInfo.IME_ACTION_GO || (event != null && event.getKeyCode() == KeyEvent.KEYCODE_ENTER)) {
                navigateFromAddress(); return true;
            }
            return false;
        });
        root.addView(addressRow);

        LinearLayout nav = new LinearLayout(this);
        nav.setGravity(Gravity.CENTER);
        nav.setPadding(dp(10), 0, dp(10), dp(8));
        String[] symbols = {"‹", "›", "↻", "⌂", "＋"};
        for (int i = 0; i < symbols.length; i++) {
            final int action = i;
            Button b = button(symbols[i]);
            LinearLayout.LayoutParams p = new LinearLayout.LayoutParams(0, dp(40), 1);
            p.setMargins(dp(3), 0, dp(3), 0);
            nav.addView(b, p);
            b.setOnClickListener(v -> {
                WebView w = current();
                if (action == 0 && w != null && w.canGoBack()) w.goBack();
                else if (action == 1 && w != null && w.canGoForward()) w.goForward();
                else if (action == 2 && w != null) w.reload();
                else if (action == 3) showHome();
                else if (action == 4) addTab(null);
            });
        }
        root.addView(nav);

        webHost = new FrameLayout(this);
        webHost.setBackgroundColor(Color.WHITE);
        root.addView(webHost, new LinearLayout.LayoutParams(-1, 0, 1));

        LinearLayout footer = new LinearLayout(this);
        footer.setGravity(Gravity.CENTER_VERTICAL);
        footer.setPadding(dp(14), 0, dp(14), 0);
        footer.setBackgroundColor(PANEL);
        title = label("VibeBrowser", 11, MUTED, false);
        title.setGravity(Gravity.CENTER_VERTICAL | Gravity.LEFT);
        footer.addView(title, new LinearLayout.LayoutParams(0, dp(30), 1));
        TextView menu = label("⋮", 22, TEXT, true);
        footer.addView(menu, new LinearLayout.LayoutParams(dp(35), dp(30)));
        menu.setOnClickListener(v -> showMenu());
        root.addView(footer);
    }

    private int dp(int value) { return (int)(value * getResources().getDisplayMetrics().density + 0.5f); }

    private WebView current() {
        if (active < 0 || active >= tabs.size()) return null;
        return tabs.get(active);
    }

    private void addTab(String url) {
        WebView w = new WebView(this);
        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setSupportMultipleWindows(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        if (android.os.Build.VERSION.SDK_INT >= 26) s.setSafeBrowsingEnabled(true);
        CookieManager.getInstance().setAcceptCookie(true);
        w.setBackgroundColor(Color.WHITE);
        w.setWebChromeClient(new WebChromeClient() {
            @Override public void onReceivedTitle(WebView view, String pageTitle) {
                if (view == current()) title.setText(pageTitle == null ? "VibeBrowser" : pageTitle);
            }
            @Override public void onProgressChanged(WebView view, int progress) {
                if (view == current() && progress == 100) title.setText(view.getTitle() == null ? "Готово" : view.getTitle());
            }
        });
        w.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String scheme = uri.getScheme() == null ? "" : uri.getScheme();
                if (scheme.equals("http") || scheme.equals("https")) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); } catch (Exception ignored) {}
                return true;
            }
            @Override public void onPageFinished(WebView view, String url) {
                if (view == current()) {
                    address.setText(url);
                    title.setText(view.getTitle() == null ? "VibeBrowser" : view.getTitle());
                }
            }
        });
        tabs.add(w);
        active = tabs.size() - 1;
        webHost.addView(w, new FrameLayout.LayoutParams(-1, -1));
        updateTabs();
        if (url == null) loadHome(w); else w.loadUrl(url);
    }

    private void updateTabs() {
        tabCount.setText(String.valueOf(tabs.size()));
        for (int i = 0; i < tabs.size(); i++) tabs.get(i).setVisibility(i == active ? View.VISIBLE : View.GONE);
    }

    private void loadHome(WebView w) {
        String page = "<!doctype html><html><meta name='viewport' content='width=device-width,initial-scale=1'><body style='margin:0;background:radial-gradient(circle at 50% 10%,#421426,#090b14 65%);color:#f5f6ff;font:16px Arial;min-height:100vh;display:flex;align-items:center;justify-content:center;text-align:center'><main style='width:90%;max-width:520px'><div style='font-size:52px;font-weight:800;letter-spacing:-3px'>Vibe<span style='color:#ff6b85'>Browser</span></div><p style='color:#a7aec8'>Твой интернет. Твой ритм.</p><p style='color:#858da9;font-size:13px'>Введи адрес или запрос в строке сверху</p><div style='margin-top:32px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap'><a style='color:#ff8298' href='https://www.youtube.com'>YouTube</a><a style='color:#ff8298' href='https://www.google.com'>Google</a><a style='color:#ff8298' href='https://github.com'>GitHub</a><a style='color:#ff8298' href='https://discord.com'>Discord</a></div></main></body></html>";
        w.loadDataWithBaseURL("https://vibe.local/", page, "text/html", "UTF-8", null);
        address.setText("");
        title.setText("Новая вкладка");
    }

    private void showHome() {
        WebView w = current();
        if (w != null) loadHome(w);
    }

    private void navigateFromAddress() {
        String input = address.getText().toString().trim();
        if (input.isEmpty()) return;
        String url;
        if (input.matches("(?i)^https?://.*")) url = input;
        else if (input.matches("(?i)^[a-z0-9.-]+\\.[a-z]{2,}([/:?#].*)?$")) url = "https://" + input;
        else {
            try { url = "https://www.google.com/search?q=" + URLEncoder.encode(input, "UTF-8"); }
            catch (Exception e) { return; }
        }
        WebView w = current();
        if (w != null) {
            w.loadUrl(url);
            ((InputMethodManager)getSystemService(Context.INPUT_METHOD_SERVICE)).hideSoftInputFromWindow(address.getWindowToken(), 0);
            address.clearFocus();
        }
    }

    private void showMenu() {
        String[] options = {"Новая вкладка", "Следующая вкладка", "Закрыть вкладку", "Домой"};
        new android.app.AlertDialog.Builder(this).setTitle("VibeBrowser").setItems(options, (dialog, which) -> {
            if (which == 0) addTab(null);
            else if (which == 1 && tabs.size() > 1) { active = (active + 1) % tabs.size(); updateTabs(); WebView w=current(); if(w!=null){address.setText(w.getUrl());title.setText(w.getTitle());} }
            else if (which == 2 && tabs.size() > 1) {
                WebView old = tabs.remove(active); webHost.removeView(old); old.destroy();
                active = Math.max(0, active - 1); updateTabs(); WebView w=current(); if(w!=null){address.setText(w.getUrl());title.setText(w.getTitle());}
            } else if (which == 3) showHome();
        }).show();
    }

    @Override public void onBackPressed() {
        WebView w = current();
        if (w != null && w.canGoBack()) w.goBack();
        else if (tabs.size() > 1) {
            WebView old = tabs.remove(active); webHost.removeView(old); old.destroy();
            active = Math.max(0, active - 1); updateTabs();
        } else super.onBackPressed();
    }

    @Override protected void onDestroy() {
        for (WebView w : tabs) w.destroy();
        tabs.clear();
        super.onDestroy();
    }
}
