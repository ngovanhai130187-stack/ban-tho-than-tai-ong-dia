'use strict';
/**
 * Chạy ứng dụng thật rồi thử từng tính năng: npm test
 * Đặt SHOT_DIR=<thư mục> để lưu ảnh chụp, TEST_AUDIO=<file> để thử file nhạc riêng.
 */
const { app, BrowserWindow, dialog, screen } = require('electron');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { execFile } = require('node:child_process');
const http = require('node:http');
const { createHash } = require('node:crypto');

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'bantho-'));
process.env.BANTHO_USER_DATA = temp;
// Trang Releases giả để thử cập nhật; lúc đầu chưa có bản nào.
const fake = { version: null, body: Buffer.from('khong-phai-file-cai-dat'.repeat(5000)), badHash: false };
const site = http.createServer((request, response) => {
  if (request.url.endsWith('/latest') && fake.version) {
    response.writeHead(302, { location: `/releases/tag/v${fake.version}` }).end();
  } else if (request.url.endsWith('SHA256SUMS.txt')) {
    const hash = fake.badHash ? '0'.repeat(64) : createHash('sha256').update(fake.body).digest('hex');
    response.end(`${hash}  BanThoThanTai-Setup.exe\n`);
  } else if (request.url.endsWith('.exe')) {
    response.writeHead(200, { 'content-length': fake.body.length }).end(fake.body);
  } else response.writeHead(404).end();
}).listen(47831, '127.0.0.1');
process.env.BANTHO_UPDATE_SITE = 'http://127.0.0.1:47831/releases';
require('../src/main/main.js');
const geometry = require('../src/main/geometry.js');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const errors = [];
let failures = 0;
function check(name, ok, detail = '') {
  if (!ok) failures++;
  console.log(`${ok ? 'ĐẠT ' : 'LỖI '} ${name}${detail === '' ? '' : ` (${detail})`}`);
}

function makeWav(file) {
  const samples = 44100 * 3;
  const b = Buffer.alloc(44 + samples * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + samples * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(44100, 24); b.writeUInt32LE(88200, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(samples * 2, 40);
  for (let i = 0; i < samples; i++) b.writeInt16LE(Math.round(6000 * Math.sin(i * 0.06)), 44 + i * 2);
  fs.writeFileSync(file, b);
}

async function run() {
  await app.whenReady();
  while (!BrowserWindow.getAllWindows().length) await sleep(20);
  const win = BrowserWindow.getAllWindows()[0];
  const web = win.webContents;
  web.on('console-message', (e) => { if (e.level === 'warning' || e.level === 'error') errors.push(e.message); });
  web.on('render-process-gone', (_e, d) => errors.push(`renderer: ${d.reason}`));
  if (web.isLoading() || !web.getURL()) await new Promise((r) => web.once('did-finish-load', r));
  await sleep(1200);

  const js = (code) => web.executeJavaScript(code, true);
  const shot = async (name) => {
    if (!process.env.SHOT_DIR) return;
    fs.writeFileSync(path.join(process.env.SHOT_DIR, `${name}.png`), (await web.capturePage()).toPNG());
  };
  const click = async (selector) => {
    const { x, y } = await js(`(() => { const r = document.querySelector('${selector}').getBoundingClientRect(); return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }; })()`);
    const z = web.getZoomFactor();
    const at = { x: Math.round(x * z), y: Math.round(y * z) };
    web.sendInputEvent({ type: 'mouseDown', ...at, button: 'left', clickCount: 1 });
    web.sendInputEvent({ type: 'mouseUp', ...at, button: 'left', clickCount: 1 });
    await sleep(80);
  };
  const press = async (keyCode) => {
    web.sendInputEvent({ type: 'keyDown', keyCode });
    web.sendInputEvent({ type: 'keyUp', keyCode });
    await sleep(80);
  };
  const count = () => js('App.mo.count');
  // Tay nắm phải nhận được chuột trên phần lớn diện tích, không bị nút khác che
  check('Tay nắm bấm được', await js(`[...document.querySelectorAll('[data-grip]')].every((g) => { const r = g.getBoundingClientRect(); return [.15, .5, .85].every((t) => document.elementFromPoint(r.x + r.width * t, r.y + r.height * t) === g); })`));

  check('Kích thước vùng hiển thị', (await js('innerWidth + "x" + innerHeight')) === '420x620', await js('innerWidth + "x" + innerHeight'));
  check('Đủ font tiếng Việt', await js(`document.fonts.load('600 14px "Be Vietnam Pro"', 'Ộễ').then((f) => f.length > 0)`));
  await shot('1-mo-dau');

  // Âm thanh: dựng offline từng nhạc cụ, đo biên độ
  const peaks = await js(`(async () => {
    const out = {};
    for (const [name, args] of [['woodblock', []], ['smallBell', []], ['bowl', []], ['ignite', []], ['crackle', []], ['pluck', [440]], ['pad', [[110, 146], 2]], ['hum', [146, 1.5]], ['flute', [440, 1.5]]]) {
      const ctx = new OfflineAudioContext(1, 44100 * 2, 44100);
      // Tiếng lách tách cố ý to nhỏ ngẫu nhiên, nên nghe cả một tràng thay vì một tiếng
      for (let i = 0; i < (name === 'crackle' ? 24 : 1); i++) App.synth[name](ctx, ctx.destination, 0.01 + i * 0.05, ...args);
      const data = (await ctx.startRendering()).getChannelData(0);
      out[name] = +data.reduce((m, v) => Math.max(m, Math.abs(v)), 0).toFixed(3);
    }
    return out;
  })()`);
  for (const [name, peak] of Object.entries(peaks)) check(`Âm ${name}`, peak > 0.01 && peak <= 1.35, `đỉnh ${peak}`);

  // Cả bản tụng niệm: 8 câu, đủ phách, không vỡ tiếng, không khoảng lặng dài
  const chant = await js(`(async () => {
    const beats = App.chant.SCORE.every((p) => [p.voice, p.flute].every((l) => l.reduce((s, n) => s + n.beats, 0) === 16) && p.voice.every((n) => n.beats > 0));
    const rate = 22050, ctx = new OfflineAudioContext(1, rate * 122, rate);
    let t = 0;
    for (let i = 0; i < 8; i++) t += App.chant.schedule(ctx, ctx.destination, t, i);
    const d = (await ctx.startRendering()).getChannelData(0);
    let peak = 0, quiet = 0;
    for (let s = 0; s < Math.floor(t); s++) {
      let sum = 0;
      for (let i = s * rate; i < (s + 1) * rate; i++) { sum += d[i] * d[i]; peak = Math.max(peak, Math.abs(d[i])); }
      if (Math.sqrt(sum / rate) < 0.01) quiet++;
    }
    return { beats, seconds: Math.round(t), peak: +peak.toFixed(2), quiet };
  })()`);
  check('Bản tụng niệm không lời', chant.beats && chant.peak > 0.15 && chant.peak < 1 && chant.quiet === 0, JSON.stringify(chant));

  // Gõ mõ
  await click('#moButton');
  check('Bấm chuột gõ mõ', (await count()) === 1, await count());
  await press('Space');
  check('Phím Space gõ mõ, không gõ đúp', (await count()) === 2, await count());
  const seen = await js(`[...document.querySelectorAll('.float')].map((e) => e.textContent).join(' | ')`);
  check('Chữ nổi luân phiên', seen.split(' | ').length === 2 && new Set(seen.split(' | ')).size === 2, seen);
  await js(`document.querySelector('#speed').value = 100; document.querySelector('#speed').dispatchEvent(new Event('input'))`);
  await click('#btnAuto');
  await sleep(3000);
  const auto = (await count()) - 2;
  check('Tự động gõ 120 nhịp/phút', auto >= 5 && auto <= 7, `${auto} tiếng / 3 giây`);
  await shot('2-go-mo');
  win.hide();
  await sleep(300);
  const before = await count();
  await sleep(2000);
  const hidden = (await count()) - before;
  check('Vẫn gõ đều khi ẩn trong khay', hidden >= 3 && hidden <= 5, `${hidden} tiếng / 2 giây`);
  check('Ngừng vẽ khi ẩn', await js(`document.body.classList.contains('paused')`));
  win.show();
  await sleep(200);
  check('Vẽ lại khi hiện', !(await js(`document.body.classList.contains('paused')`)));
  await click('#btnAuto');
  check('Dừng tự động gõ', !(await js('App.mo.auto')));
  await js(`localStorage.setItem('bantho.knocks', '{"date":"2000-01-01","count":99}')`);

  // Câu khích lệ: đủ nhiều, không lặp liền nhau, vừa bề ngang
  const drawn = await js('Array.from({ length: 200 }, () => App.phrases.next())');
  check('Chuỗi 108 hạt sáng theo số tiếng mõ', await js(`document.querySelectorAll('#beads circle').length === 108 && document.querySelectorAll('#beads .lit').length === ((App.mo.count - 1) % 108) + 1`));
  check('Câu khích lệ đa dạng, không lặp liền', new Set(drawn).size > 60 && drawn.every((p, i) => p !== drawn[i - 1]), `${new Set(drawn).size} câu khác nhau`);
  const tooWide = await js(`(() => { const box = document.querySelector('#floats'); return [...App.phrases.LONG, ...App.phrases.SHORT, App.phrases.milestone(9), App.phrases.milestone(27), App.phrases.milestone(108)].filter((p, i, all) => { const el = document.createElement('span'); el.className = 'float' + (p.length > 20 ? ' long' : '') + (i >= all.length - 3 ? ' milestone' : ''); el.style.animation = 'none'; el.textContent = p; box.append(el); const w = el.getBoundingClientRect().width; el.remove(); return w > 376; }); })()`);
  check('Câu khích lệ vừa bề ngang', tooWide.length === 0, tooWide.join(' / '));

  // Thắp hương bằng cách bấm vào bát hương
  await click('#bowl');
  await sleep(600);
  await shot('3-dang-thap');
  await sleep(1500);
  check('Hương cháy', await js('App.incense.burning'), await js(`document.querySelector('#incenseText').textContent`));
  await sleep(6000);
  const smoke = await js('App.effects.smokeCount');
  check('Có khói hương', smoke > 200, `${smoke} hạt`);
  await shot('4-khoi-huong');

  check('Không phần nào tràn ngang', await js(`[...document.querySelectorAll('#moArea *, #toolbar *, #sutra *')].every((e) => { const r = e.getBoundingClientRect(); return !r.width || e.closest('svg') || (r.left >= document.body.getBoundingClientRect().left && r.right <= document.body.getBoundingClientRect().right); })`));

  // Dâng lễ
  const placed = () => js(`document.querySelectorAll('.offering.placed').length`);
  check('Mọi lớp ảnh 3D nạp được', await js(`[...document.images].length > 30 && [...document.images].every((i) => i.complete && i.naturalWidth > 0)`), await js('document.images.length'));
  check('Đầu ngày có sẵn hoa và trái cây', (await placed()) === 2);
  for (const item of ['coffee', 'tea', 'pig']) {
    await click('#btnOffer');
    if (item === 'coffee') await shot('5-menu-le');
    await click(`[data-offer=${item}]`);
    await sleep(700);
  }
  check('Dâng lễ, hai ông cười', await js(`document.querySelector('#altar').classList.contains('smiling')`) && (await placed()) === 5);
  await click('#btnOffer');
  await click('#btnOfferAll');
  await sleep(3200);
  check('Dâng đủ mâm 11 món', (await placed()) === 11);
  await shot('6-dang-le');
  // Windows có thể đang tắt hiệu ứng hoạt hình, nên thử rõ ràng cả hai chế độ
  console.log('Máy này tắt hiệu ứng hoạt hình:', await js(`matchMedia('(prefers-reduced-motion: reduce)').matches`));
  const planesAfterMove = async (motion, x) => {
    await win.webContents.debugger.sendCommand('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: motion }] });
    return js(`(() => { window.dispatchEvent(new PointerEvent('pointermove', { clientX: ${x}, clientY: 100 })); return [...document.querySelectorAll('.plane[data-depth]')].map((e) => e.style.transform); })()`);
  };
  win.webContents.debugger.attach('1.3');
  const moved = await planesAfterMove('no-preference', 400);
  const still = await planesAfterMove('reduce', 20);
  win.webContents.debugger.detach();
  check('Chiều sâu: các lớp xê dịch theo con trỏ', new Set(moved).size === 4, moved.join(' '));
  check('Tắt hiệu ứng hoạt hình thì các lớp đứng yên', still.join() === moved.join());

  // Đọc kinh
  await click('#btnSutra');
  await sleep(2600);
  check('Đọc kinh kèm nhạc nền', await js('App.sutra.on && App.audio.musicOn'));
  const overflow = await js(`(() => { const p = document.querySelector('#sutraLine'); const old = p.textContent; const bad = App.sutra.LINES.filter(({ line }) => { p.textContent = line; return p.getBoundingClientRect().height > 37; }).map((l) => l.line); p.textContent = old; return bad; })()`);
  check('Mọi câu kinh vừa khung 2 dòng', overflow.length === 0, overflow.join(' / '));
  await shot('7-doc-kinh');
  await click('#btnSutra');
  check('Tắt đọc kinh thì nhạc dừng', !(await js('App.audio.musicOn')));

  // Hít thở
  await click('#btnBreath');
  await sleep(300);
  const phases = [await js(`document.querySelector('#breathName').textContent`)];
  for (let i = 0; i < 2; i++) {
    await sleep(4000);
    phases.push(await js(`document.querySelector('#breathName').textContent`));
    if (i === 0) await shot('8-hit-tho');
  }
  check('Nhịp thở 4-4-4', phases.join() === 'Hít vào,Giữ hơi,Thở ra', phases.join(' → '));
  await press('Escape');
  check('Esc đóng hít thở', !(await js('App.breathing.on')));

  // Cài đặt, nhạc riêng, ghim, tắt tiếng
  await click('#btnSettings');
  let audioFile = process.env.TEST_AUDIO;
  if (!audioFile) {
    audioFile = path.join(temp, 'Kinh Phật – Chú Đại Bi #1.wav');
    makeWav(audioFile);
  }
  check('Nhạc mặc định', (await js('App.audio.style')) === 'sanskrit');
  await click('#btnMusicToggle');
  await sleep(700);
  check('Nút ♪ bật nhạc', await js('App.audio.musicOn'));
  await sleep(800);
  const song = await js('({ at: App.audio.player.currentTime, long: App.audio.player.duration, src: App.audio.player.src.split("/").pop(), name: document.querySelector("#musicName").textContent })');
  check('Phát bài Chú Đại Bi có sẵn', song.at > 0.3 && song.long > 480 && song.src === 'chu-dai-bi.mp3', JSON.stringify(song));
  await shot('8b-chon-nhac');
  await click('#btnMusicToggle');
  await click('#btnMusicToggle');
  await sleep(500);
  check('Bật lại nhạc thì nghe tiếp', (await js('App.audio.player.currentTime')) > song.at);
  await click('[data-style=calm]');
  await click('[data-style=chant]');
  await click('#btnMusicToggle');
  check('Nút ♪ tắt nhạc', !(await js('App.audio.musicOn')));
  dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [audioFile] });
  await click('#btnPickMusic');
  await sleep(1200);
  const position = await js('App.audio.player.currentTime');
  check('Phát file nhạc tự chọn', position > 0.3, `${path.basename(audioFile)}, ${position.toFixed(2)} giây`);
  await shot('9-cai-dat');
  dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [path.join(temp, 'khong-co.mp3')] });
  const known = errors.length;
  await click('#btnPickMusic');
  await sleep(800);
  check('File hỏng: báo và quay về nhạc có sẵn', await js('App.audio.trackCount === 0 && App.audio.musicOn'));
  errors.splice(known); // cảnh báo có chủ đích của bước trên
  await click('#btnMusic');
  await click('#btnSettingsClose');
  await click('#btnPin');
  check('Ghim trên cùng', win.isAlwaysOnTop());
  await click('#btnMute');
  check('Tắt tiếng', await js('App.audio.muted'));
  web.send('audio:set-muted', false);
  await sleep(100);
  check('Bật tiếng từ menu khay', !(await js('App.audio.muted')));

  // Kích thước và vị trí cửa sổ
  const area = { x: 0, y: 0, width: 1920, height: 1040 };
  const at = (x, y) => { const s = geometry.snapped({ x, y, width: 420, height: 620 }, area); return `${s.x},${s.y}`; };
  check('Thả gần góc thì hút sát góc', at(1488, 410) === '1500,420' && at(12, -9) === '0,0' && at(700, 200) === '700,200');
  const shell = () => { const b = win.getBounds(); const a = screen.getDisplayMatching(b).workArea; return { ...b, right: a.x + a.width - b.x - b.width, bottom: a.y + a.height - b.y - b.height }; };
  const fits = () => js('Math.abs(innerWidth - 420) <= 1 && Math.abs(innerHeight - 620) <= 1');
  await click('#btnSettings');
  await click('[data-corner=bottom-right]');
  await sleep(300);
  check('Đưa vào góc dưới phải', shell().right === 0 && shell().bottom === 0, JSON.stringify(shell()));
  await click('[data-size="60"]');
  await sleep(500);
  check('Thu nhỏ 60%, vẫn ở góc', shell().width === 252 && shell().height === 372 && shell().right === 0 && shell().bottom === 0 && await fits(), JSON.stringify(shell()));
  check('Đánh dấu cỡ đang chọn', await js(`document.querySelector('[data-size="60"]').getAttribute('aria-pressed') === 'true'`));
  await shot('9a-co-nho');
  await click('[data-size="130"]');
  await sleep(500);
  const large = Math.min(1.3, geometry.maxScale(screen.getPrimaryDisplay().workArea));
  check('Phóng lớn, không tràn màn hình', shell().width === Math.round(420 * large) && shell().y >= 0 && shell().bottom === 0 && await fits(), JSON.stringify(shell()));
  await shot('9a-co-lon');
  win.setSize(315, 465); // như khi kéo mép cửa sổ
  await sleep(700);
  check('Kéo mép: nội dung co theo', await fits(), await js('innerWidth + "x" + innerHeight'));
  check('Nhớ kích thước', JSON.parse(fs.readFileSync(path.join(temp, 'window-position.json'), 'utf8')).scale === 0.75);
  if (process.platform === 'win32') { // kéo bằng chuột thật của Windows
    const drag = async (x1, y1, x2, y2) => {
      const [from, to] = [[x1, y1], [x2, y2]].map(([x, y]) => screen.dipToScreenPoint({ x: Math.round(x), y: Math.round(y) }));
      const script = `Add-Type -Name M -Namespace W -MemberDefinition '[DllImport("user32.dll")] public static extern bool SetCursorPos(int x,int y); [DllImport("user32.dll")] public static extern void mouse_event(uint f,int x,int y,uint d,System.IntPtr e);'
        [W.M]::SetCursorPos(${from.x},${from.y}); Start-Sleep -m 300; [W.M]::mouse_event(2,0,0,0,0); Start-Sleep -m 200
        1..20 | % { [W.M]::SetCursorPos(${from.x}+(${to.x - from.x})*$_/20, ${from.y}+(${to.y - from.y})*$_/20); Start-Sleep -m 25 }
        Start-Sleep -m 200; [W.M]::mouse_event(4,0,0,0,0)`;
      await new Promise((resolve, reject) => execFile('powershell', ['-NoProfile', '-Command', script], (error) => (error ? reject(error) : resolve())));
      await sleep(800);
    };
    win.setPosition(200, 100);
    await sleep(300);
    let b = win.getBounds();
    const proportional = (r) => Math.abs(r.width / r.height - 420 / 620) < 0.01;
    await drag(b.x + b.width - 7, b.y + b.height - 7, b.x + b.width + 60, b.y + b.height + 92);
    let now = win.getBounds();
    check('Kéo góc dưới phải: phóng to, góc đối diện đứng yên', now.width > b.width + 50 && now.x === b.x && now.y === b.y && proportional(now) && await fits(), JSON.stringify([b, now]));
    b = now;
    await drag(b.x + 6, b.y + 6, b.x + 56, b.y + 80);
    now = win.getBounds();
    check('Kéo góc trên trái: thu nhỏ', now.width < b.width - 35 && Math.abs(now.x + now.width - b.x - b.width) <= 1 && proportional(now) && await fits(), JSON.stringify([b, now]));
    for (const [name, x, y, dx, dy] of [['phải', 1, 0.5, 40, 0], ['dưới', 0.5, 1, 0, -40], ['trên', 0.5, 0, 0, -40]]) {
      win.setPosition(250, 80); // tránh thanh taskbar che mép dưới
      await sleep(200);
      b = win.getBounds();
      // Mép trên là tay nắm trong cửa sổ, các mép khác do Windows lo và nằm ngay ngoài cửa sổ
      const [px, py] = [b.x + b.width * x + (dx && 3), b.y + b.height * y + (dy && (y ? 3 : 2))];
      await drag(px, py, px + dx, py + dy);
      now = win.getBounds();
      const wanted = name === 'dưới' ? b.height - 40 : name === 'trên' ? b.height + 40 : (b.width + 40) * 620 / 420;
      check(`Kéo mép ${name}`, Math.abs(now.height - wanted) <= 6 && proportional(now) && await fits(), JSON.stringify([b, now]));
    }
    b = win.getBounds();
    await drag(b.x + 60, b.y + 15, b.x + 60 - b.x + 12, b.y + 15 - b.y + 14);
    check('Kéo thả gần góc: tự hút sát góc', win.getBounds().x === 0 && win.getBounds().y === 0 && win.getBounds().width === b.width, JSON.stringify(win.getBounds()));
  }
  await click('[data-size="100"]');
  await click('#btnSettingsClose');
  await sleep(300);

  // Cập nhật phiên bản
  const setup = path.join(app.getPath('temp'), 'BanThoThanTai-Setup-9.9.9.exe');
  fs.rmSync(setup, { force: true });
  const info = () => js(`document.querySelector('#versionText').textContent`);
  await js('desktop.update.check(false)');
  await sleep(500);
  check('Không xem được bản mới: báo rõ', (await info()).startsWith('Chưa xem được bản mới'), await info());
  fake.version = require('../package.json').version;
  await js('desktop.update.check(false)');
  await sleep(500);
  check('Đang ở bản mới nhất', (await info()).endsWith('mới nhất'), await info());
  fake.version = '9.9.9';
  await js('desktop.update.check(false)');
  await sleep(500);
  check('Hiện thông báo có bản mới', await js(`!document.querySelector('#updateBanner').hidden`), await info());
  await shot('9b-cap-nhat');
  fake.badHash = true;
  await click('#btnUpdate');
  await sleep(1000);
  check('Từ chối file tải về bị hỏng', !fs.existsSync(setup) && (await info()).startsWith('Chưa cập nhật được'));
  fake.badHash = false;
  await click('#btnUpdate');
  await sleep(1000);
  check('Tải bản mới, khớp mã kiểm tra', fs.existsSync(setup) && fs.readFileSync(setup).equals(fake.body));
  check('File cài không chạy được: báo lại, không tự thoát', (await info()).startsWith('Chưa cập nhật được'));
  fs.rmSync(setup, { force: true });
  await click('#btnUpdateLater');

  // Mở lại: dữ liệu còn nguyên, bộ đếm sang ngày mới về 0
  web.reload();
  await new Promise((r) => web.once('did-finish-load', r));
  await sleep(500);
  check('Mở lại vẫn còn mâm lễ', (await placed()) === 11);
  await click('#btnOffer');
  await click('#btnOfferClear');
  check('Dọn bàn thờ', (await placed()) === 0);
  check('Mở lại vẫn còn hương đang cháy', await js('App.incense.burning'));
  check('Ngày mới, bộ đếm về 0', (await count()) === 0, await count());
  await js(`(() => { const s = App.store.get('incense'); s.start -= s.duration - 400; App.store.set('incense', s); })()`);
  web.reload();
  await new Promise((r) => web.once('did-finish-load', r));
  await sleep(1500);
  check('Hương tàn, có nút thắp lại', await js(`document.querySelector('#incenseText').textContent === 'Hương đã tàn' && document.querySelector('#btnIncense span').textContent === 'Thắp lại'`));
  await shot('10-huong-tan');

  win.close();
  await sleep(200);
  check('Đóng cửa sổ = thu xuống khay', !win.isDestroyed() && !win.isVisible());
  check('Không có lỗi/cảnh báo trong console', errors.length === 0, errors.join(' / '));
}

run()
  .catch((error) => { failures++; console.error(error); })
  .finally(() => {
    console.log(failures ? `\n${failures} mục LỖI` : '\nTất cả đều đạt');
    // Lưu ý: Electron giữ khóa file trong thư mục tạm tới khi thoát, nên để hệ điều hành tự dọn.
    app.exit(failures ? 1 : 0);
  });
