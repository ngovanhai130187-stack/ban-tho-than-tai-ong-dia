package vn.thugian.banthothantai;

import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.database.Cursor;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.OpenableColumns;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;

/** Vỏ Android: chạy giao diện trong assets bằng WebView, lo phần chọn nhạc và giữ sáng màn hình. */
public class MainActivity extends Activity {
    private static final int PICK_MUSIC = 1;
    private WebView web;
    private boolean foreground;
    private Updater updater;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.wood_dark));
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);

        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true); // đọc file nhạc đã chép vào bộ nhớ riêng của ứng dụng
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setTextZoom(100);

        updater = new Updater(this, update -> runOnUiThread(() -> run("window.mobile && mobile.updateState(" + update + ")")));
        web.addJavascriptInterface(new Bridge(), "AndroidApp");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true; // ứng dụng một trang, không mở liên kết nào khác
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                recreate(); // hệ thống thu hồi bộ nhớ của trang: dựng lại thay vì để ứng dụng sập
                return true;
            }
        });

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(getColor(R.color.wood_dark));
        root.addView(web);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            // Android 15 vẽ tràn viền: chừa chỗ cho thanh trạng thái, tai thỏ và thanh điều hướng.
            root.setOnApplyWindowInsetsListener((view, insets) -> {
                Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(root);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    protected void onStart() {
        super.onStart();
        foreground = true;
        web.onResume();
        web.resumeTimers();
        run("window.mobile && mobile.setForeground(true)");
    }

    @Override
    protected void onStop() {
        foreground = false;
        // Tắt tiếng trước, rồi mới đóng băng bộ hẹn giờ của trang.
        web.evaluateJavascript("window.mobile && mobile.setForeground(false)", ignored -> {
            if (foreground) return; // người dùng đã kịp quay lại
            web.onPause();
            web.pauseTimers();
        });
        super.onStop();
    }

    @Override
    protected void onDestroy() {
        updater.close();
        web.resumeTimers();
        web.destroy();
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        // Đóng bảng đang mở; nếu không có gì để đóng thì về màn hình chính.
        web.evaluateJavascript("Boolean(window.mobile && mobile.back())", handled -> {
            if (!"true".equals(handled)) moveTaskToBack(true);
        });
    }

    private void run(String script) {
        web.evaluateJavascript(script, null);
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request != PICK_MUSIC) return;
        List<Uri> uris = new ArrayList<>();
        if (result == RESULT_OK && data != null) {
            ClipData clip = data.getClipData();
            if (clip != null) {
                for (int i = 0; i < clip.getItemCount(); i++) uris.add(clip.getItemAt(i).getUri());
            } else if (data.getData() != null) {
                uris.add(data.getData());
            }
        }
        new Thread(() -> {
            JSONArray tracks = importTracks(uris);
            runOnUiThread(() -> run("window.mobile && mobile.musicPicked(" + tracks + ")"));
        }).start();
    }

    /** Chép nhạc vào bộ nhớ riêng để lần sau mở lại vẫn nghe được. */
    private JSONArray importTracks(List<Uri> uris) {
        JSONArray tracks = new JSONArray();
        if (uris.isEmpty()) return tracks;
        File dir = new File(getFilesDir(), "music");
        File[] old = dir.listFiles();
        long stamp = System.currentTimeMillis();
        dir.mkdirs();
        for (int i = 0; i < uris.size(); i++) {
            File target = new File(dir, stamp + "-" + i);
            try (InputStream in = getContentResolver().openInputStream(uris.get(i))) {
                if (in == null) continue;
                Files.copy(in, target.toPath(), StandardCopyOption.REPLACE_EXISTING);
                tracks.put(new JSONObject()
                        .put("name", displayName(uris.get(i)))
                        .put("url", Uri.fromFile(target).toString()));
            } catch (IOException | SecurityException | JSONException e) {
                target.delete(); // bỏ qua file không đọc được
            }
        }
        if (tracks.length() > 0 && old != null) for (File file : old) file.delete();
        return tracks;
    }

    private String displayName(Uri uri) {
        String name = null;
        try (Cursor cursor = getContentResolver().query(uri, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (cursor != null && cursor.moveToFirst()) name = cursor.getString(0);
        }
        return name == null ? "Nhạc của bạn" : name.replaceFirst("\\.[A-Za-z0-9]{2,4}$", "");
    }

    /** Các hàm giao diện gọi được qua window.AndroidApp. */
    private final class Bridge {
        @JavascriptInterface
        public String version() {
            return BuildConfig.VERSION_NAME;
        }

        @JavascriptInterface
        public void checkUpdate(boolean quiet) {
            updater.check(quiet);
        }

        @JavascriptInterface
        public void installUpdate(String version) {
            updater.install(version);
        }

        @JavascriptInterface
        public void pickMusic() {
            runOnUiThread(() -> {
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("audio/*")
                        .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                try {
                    startActivityForResult(intent, PICK_MUSIC);
                } catch (android.content.ActivityNotFoundException e) {
                    run("window.mobile && mobile.musicPicked([])");
                }
            });
        }

        @JavascriptInterface
        public void setKeepAwake(boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }
    }
}
