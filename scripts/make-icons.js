'use strict';
/** Vẽ lại biểu tượng ứng dụng từ SVG: npm run icons */
const { app, BrowserWindow, nativeImage } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
<defs><linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d63a26"/><stop offset="1" stop-color="#7a120c"/></linearGradient>
<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0ae"/><stop offset=".5" stop-color="#f4bf48"/><stop offset="1" stop-color="#b06a17"/></linearGradient></defs>
<rect x="16" y="16" width="480" height="480" rx="104" fill="url(#r)" stroke="url(#g)" stroke-width="20"/>
<circle cx="256" cy="196" r="120" fill="#ffcf5a" opacity=".22"/>
<path d="M190 190v110M256 160v140M322 190v110" stroke="#ffdf9a" stroke-width="20" stroke-linecap="round"/>
<circle cx="190" cy="178" r="21" fill="#ff7a1c"/><circle cx="256" cy="146" r="21" fill="#ff7a1c"/><circle cx="322" cy="178" r="21" fill="#ff7a1c"/>
<circle cx="190" cy="178" r="9" fill="#fff6c9"/><circle cx="256" cy="146" r="9" fill="#fff6c9"/><circle cx="322" cy="178" r="9" fill="#fff6c9"/>
<path d="M70 262c44 40 88 32 112 28 14-60 134-60 148 0 24 4 68 12 112-28-4 96-66 160-186 160S74 358 70 262Z" fill="url(#g)" stroke="#8a4d12" stroke-width="8"/>
<path d="M112 322c18 40 54 62 104 70" fill="none" stroke="#fffbe0" stroke-width="16" stroke-linecap="round" opacity=".85"/></svg>`;

app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false });
  await win.loadURL('data:text/html,<meta charset=utf-8>');
  const dataUrl = await win.webContents.executeJavaScript(`new Promise((resolve, reject) => {
    const image = new Image();
    image.onerror = reject;
    image.onload = () => {
      const c = document.createElement('canvas');
      c.width = c.height = 512;
      c.getContext('2d').drawImage(image, 0, 0);
      resolve(c.toDataURL());
    };
    image.src = 'data:image/svg+xml;base64,${Buffer.from(SVG).toString('base64')}';
  })`);
  const icon = nativeImage.createFromDataURL(dataUrl);
  const root = path.join(__dirname, '..');
  fs.writeFileSync(path.join(root, 'build', 'icon.png'), icon.toPNG());
  const resized = (size) => icon.resize({ width: size, height: size, quality: 'best' }).toPNG();
  fs.writeFileSync(path.join(root, 'src', 'main', 'tray.png'), resized(16));
  fs.writeFileSync(path.join(root, 'src', 'main', 'tray@2x.png'), resized(32));
  fs.writeFileSync(path.join(root, 'src', 'main', 'icon.png'), resized(256));
  app.quit();
});
