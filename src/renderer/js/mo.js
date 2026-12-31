'use strict';
/** Gõ mõ: bấm chuột, phím Space hoặc tự động; đếm số lần gõ theo ngày. */
App.mo = (() => {
  const { $, store, audio } = App;
  const body = $('#moBody');
  const mallet = $('#mallet');
  const floats = $('#floats');
  const counterEl = $('#count');
  const autoButton = $('#btnAuto');
  const speed = $('#speed');
  const speedLabel = $('#speedLabel');

  const ripples = $('#ripples');
  const beads = [...document.querySelectorAll('#beads circle')];

  let day = store.get('knocks', { date: App.today(), count: 0 });
  let timer = null;
  let nextAt = 0;

  function rollDay() {
    if (day.date !== App.today()) day = { date: App.today(), count: 0 };
    paintCount();
  }

  function paintCount() {
    counterEl.textContent = day.count.toLocaleString('vi-VN');
    counterEl.classList.toggle('many', day.count > 9999);
    const lit = day.count ? ((day.count - 1) % 108) + 1 : 0;
    beads.forEach((bead, i) => bead.classList.toggle('lit', i < lit));
  }

  /** Vòng vàng lan ra và vài cánh sen bay lên theo mỗi tiếng mõ. */
  function bloom(many) {
    const add = (className, frames, options) => {
      const el = document.createElement('i');
      el.className = className;
      ripples.append(el);
      el.animate(frames, options).onfinish = () => el.remove();
    };
    if (ripples.children.length > 40) return;
    add('ripple', [{ transform: 'scale(.35)', opacity: 0.9 }, { transform: 'scale(1.15)', opacity: 0 }], { duration: 900, easing: 'ease-out' });
    for (let i = 0; i < (many ? 14 : 3); i++) {
      const side = Math.random() * 2 - 1;
      const x = side * 95;
      const y = -30 - Math.random() * 45;
      const turn = side * 260;
      add('petal', [
        { transform: `translate(${x * 0.35}px, 10px) rotate(0) scale(.5)`, opacity: 0 },
        { transform: `translate(${x * 0.8}px, ${y}px) rotate(${turn * 0.6}deg) scale(1)`, opacity: 1, offset: 0.4 },
        { transform: `translate(${x}px, ${y + 60}px) rotate(${turn}deg) scale(.8)`, opacity: 0 }
      ], { duration: 1500 + Math.random() * 700, easing: 'ease-out' });
    }
  }

  function float(message, milestone) {
    const el = document.createElement('span');
    el.className = `float${message.length > 20 ? ' long' : ''}${milestone ? ' milestone' : ''}`;
    el.textContent = message;
    el.style.setProperty('--dx', `${Math.round((Math.random() - 0.5) * (message.length > 20 ? 40 : 90))}px`);
    el.addEventListener('animationend', () => el.remove());
    floats.append(el);
    while (floats.children.length > 10) floats.firstChild.remove();
  }

  function knock() {
    audio.mo();
    rollDay();
    day.count++;
    store.set('knocks', day);
    paintCount();

    // Dùi chạm mõ ngay khi có tiếng rồi mới nảy lên, để hình và tiếng khớp nhau.
    mallet.animate(
      [{ transform: 'rotate(-24deg)' }, { transform: 'rotate(9deg)', offset: 0.5 }, { transform: 'rotate(0)' }],
      { duration: 260, easing: 'ease-out' });
    body.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.05,.91)', offset: 0.2 }, { transform: 'scale(.98,1.04)', offset: 0.5 }, { transform: 'scale(1)' }],
      { duration: 280, easing: 'ease-out' });

    const wish = App.phrases.milestone(day.count);
    if (day.count % 108 === 0) audio.bowl();
    if (wish) App.offering.smile();
    bloom(Boolean(wish));
    float(wish || App.phrases.next(), Boolean(wish));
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

  return { knock, setAuto, get count() { return day.count; }, get auto() { return Boolean(timer); } };
})();
