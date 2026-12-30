'use strict';
/** Dâng lễ nhỏ: món lễ hiện lên bàn, lấp lánh, hai ông cười tươi. */
App.offering = (() => {
  const { $, audio, effects } = App;
  const ITEMS = {
    coffee: { el: '#coffee', at: [272, 275], thanks: 'Ông Địa: “Cà phê sữa đá đúng gu quá con ơi!”' },
    tea: { el: '#tea', at: [311, 278], thanks: 'Thần Tài: “Trà thơm, lòng ấm, lộc về.”', steam: 'tea' },
    fruit: { el: '#fruit', at: [129, 274], thanks: 'Hai ông: “Trái cây tươi quá, cảm ơn con!”' }
  };
  const menu = $('#offerMenu');
  const button = $('#btnOffer');
  let smileTimer = null;

  function toggleMenu(open = menu.hidden) {
    menu.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
  }

  function smile() {
    const altar = $('#altar');
    altar.classList.add('smiling');
    clearTimeout(smileTimer);
    smileTimer = setTimeout(() => altar.classList.remove('smiling'), 7000);
  }

  function offer(name) {
    const item = ITEMS[name];
    const el = $(item.el);
    el.classList.add('placed');
    el.animate(
      [{ transform: 'translateY(-34px)', opacity: 0 }, { transform: 'translateY(3px)', opacity: 1, offset: 0.7 }, { transform: 'translateY(0)', opacity: 1 }],
      { duration: 750, easing: 'ease-out' });
    if (item.steam) effects.addSteam(item.steam);
    effects.burst(...item.at);
    setTimeout(() => { effects.burst(139, 160, 22); effects.burst(272, 160, 22); }, 350);
    audio.smallBell();
    smile();
    App.toast(item.thanks);
    toggleMenu(false);
  }

  button.addEventListener('click', () => toggleMenu());
  menu.addEventListener('click', (event) => {
    const name = event.target.closest('[data-offer]')?.dataset.offer;
    if (name) offer(name);
  });
  document.addEventListener('pointerdown', (event) => {
    if (!menu.hidden && !event.target.closest('#offerMenu, #btnOffer')) toggleMenu(false);
  });

  return { offer, toggleMenu };
})();
