'use strict';
/** Điều khiển trang trong WebView qua cổng gỡ lỗi (chỉ mở trên máy ảo) và kiểm tra các tính năng chính. */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
  const pages = await (await fetch('http://127.0.0.1:9333/json')).json();
  const socket = new WebSocket(pages.find((p) => p.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  const waiting = new Map();
  const errors = [];
  let id = 0;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (message.id) waiting.get(message.id)?.(message.result);
    else if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description);
    else if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') errors.push(message.params.entry.text);
  };
  const send = (method, params = {}) => new Promise((resolve) => {
    waiting.set(++id, resolve);
    socket.send(JSON.stringify({ id, method, params }));
  });
  const js = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true })).result.value;
  await send('Runtime.enable');
  await send('Log.enable');

  let failures = 0;
  const check = (name, ok, detail) => {
    if (!ok) failures++;
    console.log(`${ok ? 'ĐẠT ' : 'LỖI '} ${name} (${JSON.stringify(detail)})`);
  };

  console.log(await js('navigator.userAgent'));
  const box = await js(`({ width: innerWidth, height: innerHeight, bottom: Math.round(document.querySelector('#toolbar').getBoundingClientRect().bottom) })`);
  check('Khung nhìn vừa màn hình', box.width >= 419 && box.bottom <= box.height + 1 && box.bottom > box.height - 12, box);
  const font = await js(`document.fonts.load('600 14px "Be Vietnam Pro"', 'Ộễ').then((f) => f.map((x) => x.status))`);
  check('Font tiếng Việt', font?.[0] === 'loaded', font);
  const count = await js('App.mo.knock(), App.mo.knock(), App.mo.count');
  check('Gõ mõ', count >= 2, count);
  await js(`document.querySelector('#btnIncense').click(); document.querySelector('#btnMusicToggle').click()`);
  await sleep(7000);
  const smoke = await js('App.effects.smokeCount');
  check('Khói hương', smoke > 20, smoke); // máy ảo vẽ chậm nên ít hạt hơn máy thật
  const song = await js('({ at: App.audio.player.currentTime, long: App.audio.player.duration, on: App.audio.musicOn, error: App.audio.player.error?.message })');
  check('Phát bài Chú Đại Bi có sẵn', song.on && song.at > 0.3 && song.long > 480, song);
  check('Nút Back đóng Cài đặt', await js(`document.querySelector('#btnSettings').click(), mobile.back() && document.querySelector('#settings').hidden`), true);
  const text = () => js(`document.querySelector('#versionText').textContent`);
  await js('desktop.update.check(false)');
  await sleep(6000);
  check('Cầu nối cập nhật có phản hồi', !['Đang xem bản mới…', ''].includes(await text()), await text());
  await js(`document.querySelector('#btnMusicToggle').click()`);
  check('Không có lỗi trong trang', errors.length === 0, errors);
  socket.close();
  process.exit(failures ? 1 : 0);
}

main().catch((error) => { console.error(error); process.exit(1); });
setTimeout(() => { console.error('LỖI  Quá thời gian chờ'); process.exit(1); }, 150000);
