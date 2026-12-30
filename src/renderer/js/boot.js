'use strict';
/** Chèn tranh SVG vào trang trước khi các tính năng gắn sự kiện. */
App.$('#stageArt').innerHTML = App.art.altar();
App.$('#moButton').innerHTML = App.art.mo();
for (const el of document.querySelectorAll('[data-icon]')) {
  el.insertAdjacentHTML('afterbegin', App.art.icons[el.dataset.icon]);
}
