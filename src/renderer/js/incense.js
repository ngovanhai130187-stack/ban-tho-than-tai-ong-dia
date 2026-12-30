'use strict';
/** Thắp hương: 3 nén hương cháy tàn dần theo thời gian thực, nhớ cả khi mở lại ứng dụng. */
App.incense = (() => {
  const { $, store, audio, effects } = App;
  const STICKS = [{ x: 202, lean: -9 }, { x: 210, lean: 0 }, { x: 218, lean: 9 }];
  const BASE_Y = 244;
  const FULL = 66;
  const STUB = 11;
  const NS = 'http://www.w3.org/2000/svg';

  const layer = $('#sticks');
  const button = $('#btnIncense');
  const label = $('#btnIncense span');
  const bar = $('#incenseBar');
  const text = $('#incenseText');

  let minutes = store.get('incenseMinutes', 15);
  let state = store.get('incense', null); // { start, duration } tính bằng ms
  let lighting = false;
  let nextCrackle = 0;

  const sticks = STICKS.map(({ x, lean }) => {
    const group = document.createElementNS(NS, 'g');
    const line = (color, width) => {
      const el = document.createElementNS(NS, 'line');
      el.setAttribute('stroke', color);
      el.setAttribute('stroke-width', width);
      el.setAttribute('stroke-linecap', 'round');
      group.append(el);
      return el;
    };
    const foot = line('#ff4a34', 1.8);
    const body = line('#e0a552', 2.6);
    const ash = line('#d9d2c8', 2.6);
    layer.append(group);
    return { x, lean, foot, body, ash, group };
  });

  const setLine = (el, a, b) => {
    el.setAttribute('x1', a.x); el.setAttribute('y1', a.y);
    el.setAttribute('x2', b.x); el.setAttribute('y2', b.y);
  };

  function draw(progress, burning) {
    const length = FULL - (FULL - STUB) * progress;
    const tips = sticks.map(({ x, lean, foot, body, ash }) => {
      const at = (l) => ({ x: x + (lean * l) / FULL, y: BASE_Y - l });
      setLine(foot, at(-4), at(STUB));
      setLine(body, at(STUB), at(Math.max(STUB, length - 3)));
      setLine(ash, at(Math.max(STUB, length - 3)), at(length));
      body.style.display = length > STUB + 0.5 ? '' : 'none';
      return at(length);
    });
    effects.setEmbers(burning ? tips : []);
  }

  function render(caption, remaining, buttonLabel) {
    text.textContent = caption;
    bar.style.transform = `scaleX(${remaining})`;
    label.textContent = buttonLabel;
    button.classList.toggle('active', remaining > 0);
  }

  const clock = (ms) => {
    const s = Math.ceil(ms / 1000);
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  };

  function tick() {
    if (lighting) return;
    if (!state) {
      render('Chưa thắp hương', 0, 'Thắp hương');
      return;
    }
    const elapsed = Date.now() - state.start;
    if (elapsed >= state.duration) {
      if (!state.done) {
        state.done = true;
        store.set('incense', state);
        audio.smallBell();
        App.toast('Hương đã tàn, nguyện bình an ở lại');
      }
      draw(1, false);
      layer.style.display = '';
      render('Hương đã tàn', 0, 'Thắp lại');
      return;
    }
    const progress = Math.max(0, elapsed / state.duration);
    layer.style.display = '';
    draw(progress, true);
    render(`Hương còn ${clock(state.duration - elapsed)}`, 1 - progress, 'Thắp lại');
    if (Date.now() > nextCrackle) {
      if (nextCrackle) audio.crackle();
      nextCrackle = Date.now() + 2500 + Math.random() * 6000;
    }
  }

  async function light() {
    if (lighting) return;
    lighting = true;
    effects.setEmbers([]);
    draw(0, false);
    layer.style.display = '';
    render('Đang thắp hương…', 0, 'Đang thắp…');
    audio.ignite();
    const drops = sticks.map(({ group }, i) => group.animate(
      [{ transform: 'translateY(-46px)', opacity: 0 }, { opacity: 1, offset: 0.4 }, { transform: 'translateY(0)', opacity: 1 }],
      { duration: 650, delay: i * 170, easing: 'cubic-bezier(.3,.9,.4,1)', fill: 'backwards' }));
    await Promise.all(drops.map((a) => a.finished));
    draw(0, true);
    for (const { x, lean } of STICKS) effects.burst(x + lean, BASE_Y - FULL, 9);
    await new Promise((resolve) => setTimeout(resolve, 350));
    state = { start: Date.now(), duration: minutes * 60000 };
    store.set('incense', state);
    lighting = false;
    audio.smallBell();
    tick();
  }

  layer.style.display = 'none';
  button.addEventListener('click', light);
  const bowl = $('#bowl');
  bowl.addEventListener('click', light);
  bowl.addEventListener('keydown', (event) => { if (event.key === 'Enter') light(); });
  tick();
  setInterval(tick, 500);

  return {
    light,
    get burning() { return Boolean(state) && !state.done && !lighting; },
    get minutes() { return minutes; },
    setMinutes(value) {
      minutes = value;
      store.set('incenseMinutes', value);
    }
  };
})();
