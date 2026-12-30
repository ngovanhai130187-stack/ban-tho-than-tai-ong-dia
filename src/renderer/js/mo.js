'use strict';
/** Gõ mõ: bấm chuột, phím Space hoặc tự động; đếm số lần gõ theo ngày. */
App.mo = (() => {
  const { $, store, audio } = App;
  const PHRASES = ['Tâm An', 'Bớt Căng Thẳng', 'Công Đức +1', 'Thả Lỏng Nào', 'Tài Lộc +1', 'Mọi Chuyện Sẽ Ổn'];
  const body = $('#moBody');
  const mallet = $('#mallet');
  const floats = $('#floats');
  const counterEl = $('#count');
  const autoButton = $('#btnAuto');
  const speed = $('#speed');
  const speedLabel = $('#speedLabel');

  let day = store.get('knocks', { date: App.today(), count: 0 });
  let phrase = 0;
  let timer = null;
  let nextAt = 0;

  function rollDay() {
    if (day.date !== App.today()) day = { date: App.today(), count: 0 };
    counterEl.textContent = day.count.toLocaleString('vi-VN');
  }

  function float(message, milestone) {
    const el = document.createElement('span');
    el.className = milestone ? 'float milestone' : 'float';
    el.textContent = message;
    el.style.setProperty('--dx', `${Math.round(Math.random() * 90 - 45)}px`);
    el.addEventListener('animationend', () => el.remove());
    floats.append(el);
    while (floats.children.length > 10) floats.firstChild.remove();
  }

  function knock() {
    audio.mo();
    rollDay();
    day.count++;
    store.set('knocks', day);
    counterEl.textContent = day.count.toLocaleString('vi-VN');

    // Dùi chạm mõ ngay khi có tiếng rồi mới nảy lên, để hình và tiếng khớp nhau.
    mallet.animate(
      [{ transform: 'rotate(-24deg)' }, { transform: 'rotate(9deg)', offset: 0.5 }, { transform: 'rotate(0)' }],
      { duration: 260, easing: 'ease-out' });
    body.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.05,.91)', offset: 0.2 }, { transform: 'scale(.98,1.04)', offset: 0.5 }, { transform: 'scale(1)' }],
      { duration: 280, easing: 'ease-out' });

    if (day.count % 108 === 0) {
      audio.bowl();
      float('Tròn 108 tiếng mõ', true);
    } else {
      float(PHRASES[phrase++ % PHRASES.length]);
    }
  }

  // Thanh trượt 0..100 → 24..120 nhịp/phút.
  const interval = () => 60000 / (24 + (Number(speed.value) / 100) * 96);

  function schedule() {
    timer = setTimeout(() => {
      knock();
      // Cộng dồn mốc thời gian để nhịp không trôi; bỏ qua nhịp lỡ khi máy ngủ.
      nextAt = Math.max(nextAt + interval(), performance.now() + 50);
      schedule();
    }, Math.max(0, nextAt - performance.now()));
  }

  function setAuto(on) {
    clearTimeout(timer);
    timer = null;
    autoButton.setAttribute('aria-pressed', String(on));
    autoButton.textContent = on ? 'Dừng gõ' : 'Tự động gõ';
    if (on) {
      nextAt = performance.now() + 150;
      schedule();
    }
  }

  function updateSpeed() {
    const v = Number(speed.value);
    speedLabel.textContent = v < 34 ? 'Chậm' : v < 67 ? 'Vừa' : 'Nhanh';
    store.set('moSpeed', v);
    if (timer) {
      clearTimeout(timer);
      nextAt = performance.now() + interval();
      schedule();
    }
  }

  speed.value = store.get('moSpeed', 30);
  updateSpeed();
  rollDay();
  setInterval(rollDay, 30000);
  speed.addEventListener('input', updateSpeed);
  autoButton.addEventListener('click', () => setAuto(!timer));
  $('#moButton').addEventListener('pointerdown', (event) => { if (event.button === 0) knock(); });
  // Enter khi đang focus (bấm chuột đã xử lý ở pointerdown để không bị trễ).
  $('#moButton').addEventListener('click', (event) => { if (event.detail === 0) knock(); });

  return { knock, setAuto, PHRASES, get count() { return day.count; }, get auto() { return Boolean(timer); } };
})();
