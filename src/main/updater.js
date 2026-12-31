'use strict';
/**
 * Xem và cài bản mới từ trang Releases trên GitHub, ngay trong ứng dụng.
 * Chỉ tải về, không gửi gì về máy hay người dùng.
 */
const { app, net } = require('electron');
const { spawn } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const RELEASES = 'https://github.com/ngovanhai130187-stack/ban-tho-than-tai-ong-dia/releases';
// Chỉ bản chạy từ mã nguồn mới đổi được nguồn, để kiểm thử.
const SITE = (!app.isPackaged && process.env.BANTHO_UPDATE_SITE) || RELEASES;
const current = require('../../package.json').version;

const portableFile = process.env.PORTABLE_EXECUTABLE_FILE;
const FILE = portableFile ? 'BanThoThanTai-portable.exe' : 'BanThoThanTai-Setup.exe';

function newer(found, base) {
  const a = found.split('.').map(Number);
  const b = base.split('.').map(Number);
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return false;
}

/** Trang "latest" chuyển hướng tới .../releases/tag/v1.2.0, nên không cần gọi API có giới hạn lượt. */
function latest() {
  return new Promise((resolve, reject) => {
    const request = net.request({ url: `${SITE}/latest`, redirect: 'manual', cache: 'no-store' });
    const timer = setTimeout(() => { request.abort(); reject(new Error('Quá thời gian chờ')); }, 15000);
    const settle = (done, value) => { clearTimeout(timer); done(value); };
    request.on('redirect', (_status, _method, url) => {
      const version = /\/tag\/v(\d+\.\d+\.\d+)$/.exec(url)?.[1];
      if (version) settle(resolve, version);
      else settle(reject, new Error(`Không có bản nào ở ${url}`));
      request.abort();
    });
    request.on('response', (response) => settle(reject, new Error(`HTTP ${response.statusCode}`)));
    request.on('error', (error) => settle(reject, error));
    request.end();
  });
}

async function download(version, onProgress) {
  const base = `${SITE}/download/v${version}`;
  const sums = await net.fetch(`${base}/SHA256SUMS.txt`, { cache: 'no-store' });
  if (!sums.ok) throw new Error(`SHA256SUMS: HTTP ${sums.status}`);
  const expected = (await sums.text()).split('\n').map((l) => l.trim().split(/\s+\*?/)).find(([, name]) => name === FILE)?.[0];
  if (!expected) throw new Error(`Bản ${version} thiếu ${FILE}`);

  const response = await net.fetch(`${base}/${FILE}`, { cache: 'no-store' });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const size = Number(response.headers.get('content-length')) || 0;
  // Bản portable: đặt cạnh file đang chạy; bản cài đặt: thư mục tạm.
  const target = portableFile
    ? path.join(path.dirname(portableFile), `BanThoThanTai-${version}-portable.exe`)
    : path.join(app.getPath('temp'), `BanThoThanTai-Setup-${version}.exe`);
  const part = `${target}.part`;
  const hash = createHash('sha256');
  const file = await fs.promises.open(part, 'w');
  try {
    let got = 0;
    let shown = -1;
    for await (const chunk of response.body) {
      await file.write(chunk);
      hash.update(chunk);
      got += chunk.length;
      const percent = size ? Math.floor((got * 100) / size) : 0;
      if (percent !== shown) onProgress((shown = percent) / 100);
    }
  } finally {
    await file.close();
  }
  if (hash.digest('hex') !== expected.toLowerCase()) {
    await fs.promises.rm(part, { force: true });
    throw new Error('File tải về không khớp mã kiểm tra');
  }
  await fs.promises.rename(part, target);
  return target;
}

/** Mở file cài đặt, tách khỏi ứng dụng; báo lỗi nếu Windows không chạy được. */
function start(file, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(file, args, { detached: true, stdio: 'ignore' });
    child.once('error', reject);
    child.once('spawn', () => { child.unref(); resolve(); });
  });
}

/** send(state) nhận { kind, version?, done?, why? }. */
function createUpdater(send, launch = start) {
  let busy = false;

  async function check(quiet) {
    if (busy) return;
    busy = true;
    if (!quiet) send({ kind: 'checking' });
    try {
      const version = await latest();
      send(newer(version, current) ? { kind: 'ready', version } : { kind: 'uptodate' });
    } catch (error) {
      console.warn('Không xem được bản mới:', error.message);
      send(quiet ? { kind: 'idle' } : { kind: 'failed', why: 'Chưa xem được bản mới. Bạn kiểm tra mạng rồi thử lại.' });
    } finally {
      busy = false;
    }
  }

  async function install(version) {
    if (busy || !/^\d+\.\d+\.\d+$/.test(version) || !newer(version, current)) return;
    busy = true;
    send({ kind: 'downloading', version, done: 0 });
    try {
      const file = await download(version, (done) => send({ kind: 'downloading', version, done }));
      send({ kind: 'installing', version });
      await launch(file, portableFile ? [] : ['--updated', '/S', '--force-run']);
      setTimeout(() => app.quit(), 800);
    } catch (error) {
      console.warn('Không tải được bản mới:', error.message);
      send({ kind: 'failed', version, why: `Chưa cập nhật được bản ${version}. Bạn kiểm tra mạng rồi thử lại.` });
      busy = false;
    }
  }

  return { check, install };
}

module.exports = { createUpdater, newer, current };
