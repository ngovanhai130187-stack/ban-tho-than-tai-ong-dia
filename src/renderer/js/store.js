'use strict';
/** Không gian tên chung của giao diện (script cổ điển, vì module ES không nạp được qua file://). */
window.App = window.App || {};

/** Lưu trữ cục bộ, chịu được dữ liệu hỏng. */
App.store = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(`bantho.${key}`);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(`bantho.${key}`, JSON.stringify(value));
    } catch (error) {
      console.warn('Không lưu được', key, error);
    }
  }
};

App.$ = (selector) => document.querySelector(selector);

/** Ngày theo giờ máy, dạng YYYY-MM-DD. */
App.today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

App.toast = (message) => {
  const el = App.$('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(App.toast.timer);
  App.toast.timer = setTimeout(() => el.classList.remove('show'), 2800);
};
