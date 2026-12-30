'use strict';
/** Kết nối thanh tiêu đề, bảng cài đặt, phím tắt và tiến trình chính của Electron. */
(() => {
  const { $, store, audio } = App;
  const { desktop } = window;
  const percent = (value) => `${Math.round(value * 100)}%`;

  // ---- Thanh tiêu đề ----
  function setPinned(value) {
    store.set('pinned', value);
    $('#btnPin').setAttribute('aria-pressed', String(value));
    desktop.setPinned(value);
  }
  function setMuted(value) {
    audio.setMuted(value);
    $('#btnMute').setAttribute('aria-pressed', String(value));
    $('#btnMute').title = value ? 'Bật tiếng' : 'Tắt tiếng';
    desktop.reportMuted(value);
  }
  $('#btnPin').addEventListener('click', () => setPinned(!store.get('pinned', false)));
  $('#btnMute').addEventListener('click', () => setMuted(!audio.muted));
  $('#btnTray').addEventListener('click', () => desktop.hideToTray());
  $('#btnClose').addEventListener('click', () => desktop.quit());
  desktop.onSetMuted(setMuted);
  desktop.onSetPinned(setPinned);
  desktop.onVisibility((visible) => App.effects.setRunning(visible));

  // ---- Bảng cài đặt ----
  const settings = $('#settings');
  function toggleSettings(open = settings.hidden) {
    settings.hidden = !open;
    $('#btnSettings').classList.toggle('active', open);
  }
  $('#btnSettings').addEventListener('click', () => toggleSettings());
  $('#btnSettingsClose').addEventListener('click', () => toggleSettings(false));

  function paintRange(input) {
    const { min, max, value } = input;
    input.style.setProperty('--fill', `${((value - min) / (max - min)) * 100}%`);
  }
  for (const input of document.querySelectorAll('input[type=range]')) {
    input.addEventListener('input', () => paintRange(input));
  }

  for (const input of document.querySelectorAll('[data-volume]')) {
    const name = input.dataset.volume;
    const output = input.nextElementSibling;
    input.value = Math.round(audio.volumes[name] * 100);
    output.textContent = percent(audio.volumes[name]);
    input.addEventListener('input', () => {
      audio.setVolume(name, input.value / 100);
      output.textContent = `${input.value}%`;
    });
    // Nghe thử khi thả tay
    input.addEventListener('change', () => {
      if (name === 'mo') audio.mo();
      if (name === 'bell') audio.smallBell();
    });
  }

  for (const b of document.querySelectorAll('[data-size]')) b.addEventListener('click', () => desktop.setSize(b.dataset.size));
  for (const b of document.querySelectorAll('[data-corner]')) b.addEventListener('click', () => desktop.moveToCorner(b.dataset.corner));
  for (const grip of document.querySelectorAll('[data-grip]')) {
    let waiting = false;
    grip.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      grip.setPointerCapture(event.pointerId);
      desktop.grip(grip.dataset.grip);
    });
    grip.addEventListener('pointermove', (event) => {
      if (waiting || !grip.hasPointerCapture(event.pointerId)) return;
      waiting = true; // mỗi khung hình đổi cỡ nhiều nhất một lần
      requestAnimationFrame(() => {
        waiting = false;
        desktop.gripMove();
      });
    });
    grip.addEventListener('lostpointercapture', () => desktop.grip(null));
  }
  desktop.onSize((percent) => {
    for (const b of document.querySelectorAll('[data-size]')) b.setAttribute('aria-pressed', String(Math.abs(b.dataset.size - percent) <= 1));
  });

  const opacity = $('#opacity');
  function applyOpacity() {
    $('#opacityValue').textContent = `${opacity.value}%`;
    store.set('opacity', Number(opacity.value));
    desktop.setOpacity(opacity.value / 100);
  }
  opacity.value = store.get('opacity', 100);
  opacity.addEventListener('input', applyOpacity);

  const durations = [...document.querySelectorAll('[data-minutes]')];
  function paintDuration() {
    for (const b of durations) b.setAttribute('aria-pressed', String(Number(b.dataset.minutes) === App.incense.minutes));
  }
  for (const b of durations) {
    b.addEventListener('click', () => {
      App.incense.setMinutes(Number(b.dataset.minutes));
      paintDuration();
      if (App.incense.burning) App.toast('Thời gian mới áp dụng cho lần thắp hương sau');
    });
  }

  // ---- Nhạc nền ----
  const styles = [...document.querySelectorAll('[data-style]')];
  for (const b of styles) b.addEventListener('click', () => audio.setStyle(b.dataset.style));
  function paintMusic() {
    const { track, trackCount, musicOn } = audio;
    $('#btnMusic').textContent = musicOn ? 'Dừng nhạc' : 'Phát nhạc';
    $('#btnMusic').setAttribute('aria-pressed', String(musicOn));
    const toggle = $('#btnMusicToggle');
    toggle.setAttribute('aria-pressed', String(musicOn));
    toggle.title = musicOn ? 'Tắt nhạc' : 'Bật nhạc';
    toggle.setAttribute('aria-label', toggle.title);
    $('#musicName').textContent = track ? track.name : '';
    $('#musicName').title = track ? track.name : '';
    for (const b of styles) b.setAttribute('aria-pressed', String(b.dataset.style === audio.style));
    $('#musicStyles').hidden = trackCount > 0;
    $('#btnNextTrack').hidden = trackCount < 2;
    $('#btnClearTracks').hidden = trackCount === 0;
  }
  audio.onMusicChange(paintMusic);
  for (const id of ['#btnMusic', '#btnMusicToggle']) {
    $(id).addEventListener('click', () => (audio.musicOn ? audio.stopMusic() : audio.startMusic()));
  }
  $('#btnNextTrack').addEventListener('click', () => audio.nextTrack());
  $('#btnClearTracks').addEventListener('click', () => audio.setTracks([]));
  $('#btnPickMusic').addEventListener('click', async () => {
    const files = await desktop.pickMusic();
    if (!files.length) return;
    audio.setTracks(files);
    if (!audio.musicOn) audio.startMusic();
  });

  // ---- Phím tắt: Space luôn là gõ mõ, kể cả khi một nút đang được chọn ----
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
      event.preventDefault();
      if (!event.repeat) App.mo.knock();
    } else if (event.key === 'Escape') {
      toggleSettings(false);
      App.offering.toggleMenu(false);
      App.breathing.stop();
    }
  }, true);
  window.addEventListener('keyup', (event) => {
    if (event.code === 'Space') event.preventDefault();
  }, true);
  window.addEventListener('dragover', (event) => event.preventDefault());
  window.addEventListener('drop', (event) => event.preventDefault());

  setPinned(store.get('pinned', false));
  setMuted(audio.muted);
  applyOpacity();
  paintDuration();
  paintMusic();
  document.querySelectorAll('input[type=range]').forEach(paintRange);
})();
