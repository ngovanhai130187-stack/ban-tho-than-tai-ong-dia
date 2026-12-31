'use strict';
/** Dựng bàn thờ và biểu tượng trước khi các tính năng gắn sự kiện. */
App.$('#stageArt').innerHTML = App.art.altar();
App.$('#moButton').innerHTML = App.art.mo();
App.$('#beads').innerHTML = App.art.beads();
for (const el of document.querySelectorAll('[data-icon]')) {
  el.insertAdjacentHTML('afterbegin', App.art.icons[el.dataset.icon]);
}

/** Chiều sâu: các lớp xê dịch ngược nhau theo con trỏ, và đung đưa rất nhẹ khi không có chuột. */
(() => {
  const planes = [...document.querySelectorAll('.plane[data-depth]')].map((el) => ({ el, depth: Number(el.dataset.depth) }));
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  const look = (x, y) => {
    for (const { el, depth } of planes) el.style.transform = `translate(${(x * depth).toFixed(2)}px, ${(y * depth * 0.6).toFixed(2)}px)`;
  };
  let touchedAt = 0;
  window.addEventListener('pointermove', (event) => {
    if (calm.matches || document.body.classList.contains('paused')) return;
    touchedAt = Date.now();
    look((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
  });
  let step = 0;
  setInterval(() => {
    if (calm.matches || document.body.classList.contains('paused') || Date.now() - touchedAt < 4000) return;
    step++;
    look(Math.sin(step * 0.9), Math.cos(step * 0.6) * 0.5);
  }, 3000);
})();
