'use strict';
/** Hướng dẫn hít thở 4-4-4: hít vào, giữ, thở ra, mỗi nhịp 4 giây. */
App.breathing = (() => {
  const { $, audio } = App;
  const PHASES = [
    { name: 'Hít vào', className: 'inhale' },
    { name: 'Giữ hơi', className: 'hold' },
    { name: 'Thở ra', className: 'exhale' }
  ];
  const SECONDS = 4;
  const overlay = $('#breathing');
  const circle = $('#breathCircle');
  const nameEl = $('#breathName');
  const countEl = $('#breathCount');
  const cycleEl = $('#breathCycle');
  const button = $('#btnBreath');
  let timer = null;
  let startAt = 0;
  let second = 0;

  function show() {
    const phase = PHASES[Math.floor(second / SECONDS) % PHASES.length];
    nameEl.textContent = phase.name;
    countEl.textContent = SECONDS - (second % SECONDS);
    cycleEl.textContent = `Vòng thở thứ ${Math.floor(second / (SECONDS * PHASES.length)) + 1}`;
    circle.className = phase.className;
    if (second % (SECONDS * PHASES.length) === 0) audio.bowl();
  }

  function schedule() {
    timer = setTimeout(() => {
      second = Math.max(second + 1, Math.floor((performance.now() - startAt) / 1000));
      show();
      schedule();
    }, startAt + (second + 1) * 1000 - performance.now());
  }

  function start() {
    if (timer) return;
    overlay.hidden = false;
    button.classList.add('active');
    circle.className = '';
    void circle.offsetWidth; // chốt trạng thái nhỏ trước khi vòng tròn bắt đầu nở
    startAt = performance.now();
    second = 0;
    show();
    schedule();
  }

  function stop() {
    clearTimeout(timer);
    timer = null;
    overlay.hidden = true;
    button.classList.remove('active');
  }

  button.addEventListener('click', () => (timer ? stop() : start()));
  $('#btnBreathStop').addEventListener('click', stop);

  return { start, stop, get on() { return Boolean(timer); } };
})();
