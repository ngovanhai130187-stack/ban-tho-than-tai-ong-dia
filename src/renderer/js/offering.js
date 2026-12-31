'use strict';
/** Dâng lễ: món lễ hiện lên bàn, lấp lánh, hai ông cười tươi. Mâm lễ được giữ đến hết ngày. */
App.offering = (() => {
  const { $, audio, effects, store } = App;
  const ITEMS = {
    flowers: { label: 'Hoa cúc', thanks: 'Hoa tươi dâng cúng, lòng thêm thanh tịnh' },
    fruit: { label: 'Mâm ngũ quả', thanks: 'Hai ông: “Trái cây tươi quá, cảm ơn con!”' },
    banana: { label: 'Nải chuối', thanks: 'Ông Địa: “Chuối chín cây, ngọt như lộc đầu ngày!”' },
    tea: { label: 'Trà nóng', thanks: 'Thần Tài: “Trà thơm, lòng ấm, lộc về.”' },
    coffee: { label: 'Cà phê sữa đá', thanks: 'Ông Địa: “Cà phê sữa đá đúng gu quá con ơi!”' },
    milktea: { label: 'Trà sữa', thanks: 'Ông Địa: “Full topping! Con hiểu ý ông ghê.”' },
    bao: { label: 'Bánh bao', thanks: 'Hai ông: “Bánh nóng hổi, bụng no lòng vui!”' },
    chung: { label: 'Bánh chưng', thanks: 'Thần Tài: “Vuông tròn hiếu nghĩa, phúc lộc đủ đầy.”' },
    xoi: { label: 'Xôi gấc', thanks: 'Thần Tài: “Xôi gấc đỏ tươi, may mắn cả ngày!”' },
    pig: { label: 'Heo quay', thanks: 'Ông Địa: “Heo quay giòn rụm, dự án chạy êm ru!”' },
    gold: { label: 'Thỏi vàng', thanks: 'Thần Tài: “Có lòng ắt có lộc, ông ghi sổ rồi nhé!”' }
  };
  const menu = $('#offerMenu');
  const list = $('#offerItems');
  const button = $('#btnOffer');
  const altar = $('#altar');
  let smileTimer = null;

  // Sáng ra bàn thờ đã có sẵn hoa và trái cây.
  const fresh = () => ({ date: App.today(), items: ['flowers', 'fruit'] });
  let day = store.get('offerings', null);
  if (!day || !Array.isArray(day.items)) day = fresh();

  for (const [name, { label }] of Object.entries(ITEMS)) {
    const item = document.createElement('button');
    item.dataset.offer = name;
    const picture = new Image();
    picture.src = `img/le-${name}.webp`;
    picture.alt = '';
    item.append(picture, label);
    list.append(item);
  }

  function paint() {
    if (day.date !== App.today()) day = fresh();
    for (const name of Object.keys(ITEMS)) {
      const placed = day.items.includes(name);
      $(`#le-${name}`).classList.toggle('placed', placed);
      list.querySelector(`[data-offer=${name}]`).classList.toggle('placed', placed);
    }
    effects.setSteam(day.items);
  }

  function toggleMenu(open = menu.hidden) {
    menu.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
  }

  function smile() {
    altar.classList.add('smiling');
    clearTimeout(smileTimer);
    smileTimer = setTimeout(() => altar.classList.remove('smiling'), 7000);
  }

  function place(name) {
    if (!day.items.includes(name)) day.items.push(name);
    store.set('offerings', day);
    paint();
    $(`#le-${name}`).animate(
      [{ transform: 'translateY(-34px) scale(.9)', opacity: 0 }, { transform: 'translateY(3px) scale(1.03, .97)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }],
      { duration: 750, easing: 'ease-out' });
    const [x, y, width, height] = App.layout.layers[`le-${name}`];
    if (name === 'flowers') { // hai bình ở hai bên
      effects.burst(x + 25, y + 30, 26);
      effects.burst(x + width - 25, y + 30, 26);
    } else {
      effects.burst(x + width / 2, y + height / 2);
    }
    audio.smallBell();
  }

  function celebrate(message) {
    setTimeout(() => { for (const [x, y] of App.layout.points.faces) effects.burst(x, y, 22); }, 350);
    smile();
    App.toast(message);
  }

  function offer(name) {
    paint(); // sang ngày mới thì dọn mâm cũ trước
    place(name);
    celebrate(ITEMS[name].thanks);
    toggleMenu(false);
  }

  let serving = false;
  async function offerAll() {
    if (serving) return;
    serving = true;
    toggleMenu(false);
    paint();
    for (const name of Object.keys(ITEMS).filter((n) => !day.items.includes(n))) {
      place(name);
      await new Promise((resolve) => setTimeout(resolve, 260));
    }
    serving = false;
    audio.bowl();
    celebrate('Mâm lễ đủ đầy, tâm thành là quý nhất!');
  }

  function clear() {
    day = { date: App.today(), items: [] };
    store.set('offerings', day);
    paint();
    toggleMenu(false);
    App.toast('Bàn thờ sạch sẽ, lòng cũng nhẹ nhàng');
  }

  paint();
  setInterval(() => { if (day.date !== App.today()) paint(); }, 60000);
  button.addEventListener('click', () => toggleMenu());
  list.addEventListener('click', (event) => {
    const name = event.target.closest('[data-offer]')?.dataset.offer;
    if (name) offer(name);
  });
  $('#btnOfferAll').addEventListener('click', offerAll);
  $('#btnOfferClear').addEventListener('click', clear);
  document.addEventListener('pointerdown', (event) => {
    if (!menu.hidden && !event.target.closest('#offerMenu, #btnOffer')) toggleMenu(false);
  });

  return { offer, offerAll, clear, toggleMenu, smile, ITEMS, get items() { return day.items; } };
})();
