package vn.thugian.banthothantai;

import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageInstaller;
import android.os.Build;
import android.util.Log;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.function.Consumer;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Xem bản mới trên trang Releases, tải ngay trong ứng dụng rồi nhờ hệ thống cài.
 * Android tự từ chối APK khác tên gói, khác khóa ký hoặc cũ hơn bản đang dùng.
 */
final class Updater {
    private static final String SITE = "https://github.com/ngovanhai130187-stack/ban-tho-than-tai-ong-dia/releases";
    private static final String FILE = "BanThoThanTai.apk";
    private static final String TAG = "Updater";
    private static final String ACTION_RESULT = "vn.thugian.banthothantai.INSTALL_RESULT";
    private static final Pattern RELEASE_TAG = Pattern.compile("/tag/v(\\d+\\.\\d+\\.\\d+)$");

    private final Context context;
    private final Consumer<JSONObject> send;
    private final BroadcastReceiver results = new Results();
    private boolean busy;

    /** send nhận { kind, version?, done?, why? }, có thể được gọi từ luồng nền. */
    Updater(Context context, Consumer<JSONObject> send) {
        this.context = context.getApplicationContext();
        this.send = send;
        IntentFilter filter = new IntentFilter(ACTION_RESULT);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            this.context.registerReceiver(results, filter, Context.RECEIVER_NOT_EXPORTED);
        } else {
            this.context.registerReceiver(results, filter);
        }
    }

    void close() {
        context.unregisterReceiver(results);
    }

    private synchronized boolean begin() {
        if (busy) return false;
        busy = true;
        return true;
    }

    private synchronized void end() {
        busy = false;
    }

    void check(boolean quiet) {
        if (!begin()) return;
        if (!quiet) report("checking", null, 0, null);
        new Thread(() -> {
            try {
                String version = latest();
                boolean isNew = newer(version, BuildConfig.VERSION_NAME);
                report(isNew ? "ready" : "uptodate", isNew ? version : null, 0, null);
            } catch (IOException e) {
                Log.w(TAG, "Không xem được bản mới", e);
                if (quiet) report("idle", null, 0, null);
                else report("failed", null, 0, "Chưa xem được bản mới. Bạn kiểm tra mạng rồi thử lại.");
            } finally {
                end();
            }
        }, "xem-ban-moi").start();
    }

    void install(String version) {
        if (!version.matches("\\d+\\.\\d+\\.\\d+") || !newer(version, BuildConfig.VERSION_NAME) || !begin()) return;
        report("downloading", version, 0, null);
        new Thread(() -> {
            PackageInstaller installer = context.getPackageManager().getPackageInstaller();
            int id = -1;
            try {
                HttpURLConnection http = open(SITE + "/download/v" + version + "/" + FILE, true);
                try {
                    if (http.getResponseCode() != 200) throw new IOException("HTTP " + http.getResponseCode());
                    long size = http.getContentLengthLong();
                    PackageInstaller.SessionParams params =
                            new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                    params.setAppPackageName(context.getPackageName());
                    if (size > 0) params.setSize(size);
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                        // Tự cập nhật chính mình nên Android thường cho cài luôn, không cần hỏi thêm.
                        params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
                    }
                    id = installer.createSession(params);
                    try (PackageInstaller.Session session = installer.openSession(id)) {
                        try (InputStream in = http.getInputStream(); OutputStream out = session.openWrite("base.apk", 0, size)) {
                            copy(in, out, size, version);
                            session.fsync(out);
                        }
                        report("installing", version, 1, null);
                        // Hệ thống phải ghi thêm kết quả vào intent nên cần FLAG_MUTABLE.
                        int flags = PendingIntent.FLAG_UPDATE_CURRENT
                                | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S ? PendingIntent.FLAG_MUTABLE : 0);
                        Intent done = new Intent(ACTION_RESULT).setPackage(context.getPackageName()).putExtra("version", version);
                        session.commit(PendingIntent.getBroadcast(context, id, done, flags).getIntentSender());
                    }
                } finally {
                    http.disconnect();
                }
            } catch (IOException | RuntimeException e) {
                Log.w(TAG, "Không tải được bản mới", e);
                if (id >= 0) {
                    try {
                        installer.abandonSession(id);
                    } catch (RuntimeException ignored) {
                        // phiên đã đóng
                    }
                }
                report("failed", version, 0, "Chưa tải được bản " + version + ". Bạn kiểm tra mạng rồi thử lại.");
            } finally {
                end();
            }
        }, "tai-ban-moi").start();
    }

    private void copy(InputStream in, OutputStream out, long size, String version) throws IOException {
        byte[] buffer = new byte[64 * 1024];
        long got = 0;
        int shown = 0;
        for (int n; (n = in.read(buffer)) >= 0; ) {
            out.write(buffer, 0, n);
            got += n;
            int percent = size > 0 ? (int) (got * 100 / size) : 0;
            if (percent != shown) {
                shown = percent;
                report("downloading", version, percent / 100.0, null);
            }
        }
        if (size > 0 && got != size) throw new IOException("Tải thiếu: " + got + "/" + size);
    }

    /** Trang "latest" chuyển hướng tới .../releases/tag/v1.2.0, nên không cần gọi API có giới hạn lượt. */
    private String latest() throws IOException {
        HttpURLConnection http = open(SITE + "/latest", false);
        try {
            int code = http.getResponseCode();
            String to = http.getHeaderField("Location");
            Matcher tag = to == null ? null : RELEASE_TAG.matcher(to);
            if (tag == null || !tag.find()) throw new IOException("Không có bản nào, HTTP " + code);
            return tag.group(1);
        } finally {
            http.disconnect();
        }
    }

    private static HttpURLConnection open(String url, boolean follow) throws IOException {
        HttpURLConnection http = (HttpURLConnection) new URL(url).openConnection();
        http.setInstanceFollowRedirects(follow);
        http.setConnectTimeout(15_000);
        http.setReadTimeout(30_000);
        http.setUseCaches(false);
        return http;
    }

    private static boolean newer(String found, String current) {
        String[] a = found.split("\\.");
        String[] b = current.split("\\.");
        for (int i = 0; i < 3; i++) {
            int d = Integer.parseInt(a[i]) - Integer.parseInt(b[i]);
            if (d != 0) return d > 0;
        }
        return false;
    }

    private void report(String kind, String version, double done, String why) {
        try {
            send.accept(new JSONObject().put("kind", kind).putOpt("version", version).put("done", done).putOpt("why", why));
        } catch (JSONException e) {
            throw new IllegalStateException(e);
        }
    }

    private final class Results extends BroadcastReceiver {
        @Override
        @SuppressWarnings("deprecation")
        public void onReceive(Context receiverContext, Intent intent) {
            String version = intent.getStringExtra("version");
            int status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
            switch (status) {
                case PackageInstaller.STATUS_PENDING_USER_ACTION:
                    Intent confirm = intent.getParcelableExtra(Intent.EXTRA_INTENT);
                    if (confirm != null) context.startActivity(confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
                    break;
                case PackageInstaller.STATUS_SUCCESS: // thường không kịp nhận vì tiến trình đã bị thay
                    report("uptodate", null, 0, null);
                    break;
                case PackageInstaller.STATUS_FAILURE_ABORTED:
                    report("ready", version, 0, null);
                    break;
                case PackageInstaller.STATUS_FAILURE_STORAGE:
                    report("failed", version, 0, "Máy không đủ chỗ trống để cài bản " + version + ".");
                    break;
                case PackageInstaller.STATUS_FAILURE_BLOCKED:
                    report("failed", version, 0, "Máy đang chặn cài ứng dụng ngoài cửa hàng. Máy Samsung thì tắt Auto Blocker rồi thử lại.");
                    break;
                default:
                    Log.w(TAG, "Cài lỗi " + status + ": " + intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
                    report("failed", version, 0, "Máy không cài được bản " + version + ".");
            }
        }
    }
}
