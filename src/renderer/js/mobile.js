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
  const fit = () => {
    const ratio = window.innerWidth / window.innerHeight;
    viewport.content = `width=${Math.max(420, Math.ceil(660 * ratio))}, user-scalable=no`;
  };
  fit();
  window.addEventListener('resize', fit);

  const noop = () => {};
  let onVisibility = noop;
  let resolvePick = null;

  window.desktop = {
    setPinned: noop, setOpacity: noop, hideToTray: noop, quit: noop, reportMuted: noop,
    onSetMuted: noop, onSetPinned: noop,
    onVisibility: (callback) => { onVisibility = callback; },
    pickMusic: () => new Promise((resolve) => {
      resolvePick?.([]);
      resolvePick = resolve;
      android.pickMusic();
    })
  };

  // Vỏ Android gọi các hàm này.
  window.mobile = {
    setForeground(value) {
      onVisibility(value);
      App.audio.setSuspended(!value);
    },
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
})();
