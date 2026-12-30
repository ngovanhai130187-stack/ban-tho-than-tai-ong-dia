'use strict';
/** Báo có bản mới, tải và cài ngay trong ứng dụng (Windows và Android dùng chung). */
(() => {
  const { $ } = App;
  const { update } = window.desktop;
  const banner = $('#updateBanner');
  const bannerText = $('#updateText');
  const bannerButton = $('#btnUpdate');
  const info = $('#versionText');
  const checkButton = $('#btnCheckUpdate');
  let state = { kind: 'idle' };
  let dismissed = false;

  function show(next) {
    state = next;
    const { kind, version, done = 0, why } = state;
    const mine = `Phiên bản ${update.version}`;
    const downloading = `Đang tải bản ${version}… ${Math.round(done * 100)}%`;
    const installing = `Đang cài bản ${version}, ứng dụng sẽ tự mở lại`;
    info.textContent = {
      checking: 'Đang xem bản mới…',
      uptodate: `${mine}, mới nhất`,
      ready: `${mine}. Đã có bản ${version}`,
      downloading, installing,
      failed: why
    }[kind] || mine;
    const working = ['checking', 'downloading', 'installing'].includes(kind);
    checkButton.disabled = working;
    checkButton.textContent = version && !working ? 'Cập nhật ngay' : 'Kiểm tra bản mới';

    banner.hidden = !version || (dismissed && !working);
    bannerText.textContent = { ready: `Đã có bản ${version}`, downloading, installing, failed: why }[kind] || '';
    banner.style.setProperty('--done', kind === 'installing' ? 1 : done);
    bannerButton.hidden = working;
    $('#btnUpdateLater').hidden = working;
  }

  const install = () => update.install(state.version);
  update.onState(show);
  bannerButton.addEventListener('click', install);
  $('#btnUpdateLater').addEventListener('click', () => { dismissed = true; show(state); });
  checkButton.addEventListener('click', () => {
    dismissed = false;
    if (state.version) install();
    else update.check(false);
  });

  show(state);
  // Tự xem khi mở ứng dụng và mỗi 12 giờ; không có mạng thì im lặng.
  const quietCheck = () => { if (['idle', 'uptodate'].includes(state.kind)) update.check(true); };
  setTimeout(quietCheck, 4000);
  setInterval(quietCheck, 12 * 3600 * 1000);
})();
