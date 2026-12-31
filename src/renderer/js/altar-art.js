'use strict';
/**
 * Ghép bàn thờ từ các lớp ảnh 3D trong img/ (dựng bằng Blender, xem art3d/).
 * App.layout (img/layout.js) cho biết chỗ của từng lớp trên khung 420 x 340.
 */
App.art = (() => {
  const { layers, points } = App.layout;

  const place = ([x, y, width, height]) => `left:${x}px;top:${y}px;width:${width}px;height:${height}px`;
  const image = (name, { id = '', className = '', at = layers[name] } = {}) =>
    `<img src="img/${name}.webp" alt="" draggable="false"${id && ` id="${id}"`} class="layer ${className}" style="${place(at)}">`;
  const origin = ([x, y]) => `transform-origin:${x}px ${y}px`;

  /** Một ông: thân thở nhẹ, đầu gật gù với ba nét mặt chồng lên nhau. */
  const figure = (name, index, extra = '') => `
    <div id="${name}" class="figure plane" data-depth="${1.6 + index * 0.3}"><div class="breathe" style="${origin([points.headPivot[index][0], 250])}">
      ${image(`${name}-body`)}
      <div class="head plane-fill" style="${origin(points.headPivot[index])}">
        ${image(`${name}-calm`)}${image(`${name}-blink`, { className: 'blink' })}${image(`${name}-happy`, { className: 'happy' })}</div>${extra}</div></div>`;

  const offering = (name) => image(`le-${name}`, { id: `le-${name}`, className: 'offering' });
  const flame = ([x, y], i) => `<g transform="translate(${x} ${y})"><g class="flame${i ? ' late' : ''}">
      <path d="M0-21c6 8 8 13 6 18a6.300 6.300 0 0 1-12 0c-2-5 1-10 6-18Z" fill="url(#gFlame)"/><path d="M0-11c3 5 4 7 3 9a3 3 0 0 1-6 0c-1-2 0-4 3-9Z" fill="#fffbe6"/></g></g>`;
  const star = (x, y, r, delay) => `<path class="twinkle" style="animation-delay:${delay}s" d="M${x} ${y - r}l${r * 0.22} ${r * 0.78} ${r * 0.78} ${r * 0.22}-${r * 0.78} ${r * 0.22}-${r * 0.22} ${r * 0.78}-${r * 0.22}-${r * 0.78}-${r * 0.78}-${r * 0.22} ${r * 0.78}-${r * 0.22}Z" fill="#fffbe0"/>`;

  function altar() {
    const [hx, hy] = points.halo[0];
    const [ix, iy] = points.ingot[0];
    const lantern = layers.lantern;
    const right = [420 - lantern[0] - lantern[2], ...lantern.slice(1)];
    return `<div id="altar">
      ${image('back')}
      <div class="plane" data-depth="0.8">${image('halo', { className: 'halo', at: [hx - 65, hy - 65, 130, 130] })}
        ${image('lantern', { className: 'lantern' })}${image('lantern', { className: 'lantern late', at: right })}</div>
      ${figure('thanTai', 0)}
      ${figure('ongDia', 1, `<div class="fan plane-fill" style="${origin(points.fanPivot[0])}">${image('ongDia-fan')}</div>`)}
      ${['flowers', 'fruit', 'coffee', 'milktea'].map(offering).join('')}
      ${image('props')}
      <svg viewBox="0 0 420 340" class="layer overlay" aria-hidden="true"><defs>
          <linearGradient id="gFlame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff7a1c"/><stop offset=".5" stop-color="#ffc23c"/><stop offset="1" stop-color="#fff3b0"/></linearGradient></defs>
        <g id="sticks"></g>${points.candles.map(flame).join('')}</svg>
      ${['gold', 'chung', 'bao', 'xoi', 'pig', 'banana', 'tea'].map(offering).join('')}
      <button id="bowl" title="Bấm để thắp hương" aria-label="Thắp hương" style="${place([172, 170, 76, 116])}"></button>
      <div class="plane" data-depth="-2.4">${image('frame', { className: 'frame' })}</div>
      <svg viewBox="0 0 420 340" class="layer overlay" aria-hidden="true">
        ${star(ix - 12, iy - 6, 7, 0)}${star(ix + 13, iy - 2, 5, -1.3)}${star(150, 82, 6, -2)}${star(272, 100, 5, -0.7)}${star(210, 262, 6, -1.7)}${star(62, 21, 5, -2.4)}</svg>
    </div>`;
  }

  // Cái mõ nằm trong SVG để tự co cho vừa mọi khung mà không méo.
  const moLayer = (name, id = '') => {
    const [x, y, width, height] = layers[name];
    return `<image href="img/${name}.webp"${id && ` id="${id}"`} x="${x}" y="${y}" width="${width}" height="${height}"/>`;
  };
  const mo = () => `<svg viewBox="-14 0 212 129.7" aria-hidden="true">${moLayer('mo-cushion')}${moLayer('mo-body', 'moBody')}${moLayer('mo-mallet', 'mallet')}</svg>`;

  /** Vòng chuỗi 108 hạt quanh số đếm: cứ một tiếng mõ là sáng thêm một hạt. */
  const beads = () => {
    let dots = '';
    for (let i = 0; i < 108; i++) {
      const a = (i / 108) * 2 * Math.PI - Math.PI / 2;
      dots += `<circle cx="${(50 + 45 * Math.cos(a)).toFixed(2)}" cy="${(50 + 45 * Math.sin(a)).toFixed(2)}" r="${i % 27 ? 1.05 : 2}"/>`;
    }
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${dots}</svg>`;
  };

  /** Biểu tượng nét cho các nút. */
  const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const icons = {
    incense: icon('<path d="M5 16h14c0 3-3 5-7 5s-7-2-7-5ZM12 16V8M8.500 16 7 9M15.500 16 17 9M12 5c-1.500-1 1.500-2 0-3"/>'),
    book: icon('<path d="M12 6c-2-2-5-2-8-1.500v14c3-.5 6-.5 8 1.500 2-2 5-2 8-1.500v-14C17 4 14 4 12 6Zm0 0v14"/>'),
    breath: icon('<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.500" opacity=".7"/><circle cx="12" cy="12" r="10" opacity=".4"/>'),
    gift: icon('<path d="M5 9h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V9Zm11 1h1.500a2.500 2.500 0 0 1 0 5H16M8 6c-1-1.300 1-2 0-3.500M12 6c-1-1.300 1-2 0-3.500"/>'),
    settings: icon('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
    pin: icon('<path d="M9 3h6l-1 6 4 4H6l4-4-1-6ZM12 13v8"/>'),
    sound: icon('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500H4Z"/><path class="on" d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/><path class="off" d="m16 9.500 5 5m0-5-5 5"/>'),
    music: icon('<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>'),
    tray: icon('<path d="M6 18h12"/>'),
    close: icon('<path d="m6.500 6.500 11 11m0-11-11 11"/>')
  };

  return { altar, mo, beads, icons };
})();
