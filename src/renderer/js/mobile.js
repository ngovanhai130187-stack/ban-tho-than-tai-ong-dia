'use strict';
/**
 * Lớp thích ứng cho bản Android: thay phần "desktop" của Electron bằng cầu nối AndroidApp
 * và chỉnh khung nhìn cho màn hình điện thoại. Trên Windows file này không làm gì.
 */
(() => {
  const android = window.AndroidApp;
  if (!android) return;
  document.documentElement.classList.add('mobile');

  // Giao diện thiết kế ở bề ngang 420px, cao tối thiểu 660px.
  const viewport = document.querySelector('meta[name=viewport]');
  let currentWidth = 0;
  const fit = () => {
    if (!window.innerWidth || !window.innerHeight) return; // WebView chưa được xếp chỗ, chờ sự kiện resize
    const width = Math.max(420, Math.round((660 * window.innerWidth) / window.innerHeight));
    if (Math.abs(width - currentWidth) < 3) return; // đổi khung nhìn lại sinh ra resize: tránh lặp vô tận
    currentWidth = width;
    viewport.content = `width=${width}, user-scalable=no`;
  };
  fit();
  window.addEventListener('resize', fit);

  const noop = () => {};
  let onVisibility = noop;
  let onUpdateState = noop;
  let resolvePick = null;

  window.desktop = {
    setPinned: noop, setOpacity: noop, setSize: noop, moveToCorner: noop, onSize: noop, grip: noop, gripMove: noop, hideToTray: noop, quit: noop, reportMuted: noop,
    onSetMuted: noop, onSetPinned: noop,
    onVisibility: (callback) => { onVisibility = callback; },
    update: {
      version: android.version(),
      check: (quiet) => android.checkUpdate(quiet),
      install: (version) => android.installUpdate(version),
      onState: (callback) => { onUpdateState = callback; }
    },
    pickMusic: () => new Promise((resolve) => {
      resolvePick?.([]);
      resolvePick = resolve;
      android.pickMusic();
    })
  };

  // Chờ mọi file nạp xong: trên máy chậm, vỏ Android có thể gọi vào khi App chưa sẵn sàng.
  document.addEventListener('DOMContentLoaded', () => {
    // Vỏ Android gọi các hàm này.
    window.mobile = {
      setForeground(value) {
        onVisibility(value);
        App.audio.setSuspended(!value);
      },
      updateState(state) { onUpdateState(state); },
      musicPicked(tracks) {
        resolvePick?.(tracks);
        resolvePick = null;
      },
      /** Trả về true nếu nút Back vừa đóng một bảng đang mở. */
      back() {
        const open = !document.querySelector('#settings').hidden || !document.querySelector('#offerMenu').hidden || App.breathing.on;
        if (open) window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        return open;
      }
    };

    // Giữ màn hình sáng khi đang gõ mõ tự động, nghe nhạc hoặc hít thở.
    let awake = false;
    setInterval(() => {
      const wanted = App.mo.auto || App.audio.musicOn || App.breathing.on;
      if (wanted !== awake) {
        awake = wanted;
        android.setKeepAwake(awake);
      }
    }, 1000);
  });
})();
