'use strict';
const { app, BrowserWindow, Tray, Menu, ipcMain, dialog, nativeImage, screen } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { createUpdater, current } = require('./updater.js');

const APP_TITLE = 'Bàn Thờ Thần Tài - Ông Địa Thư Giãn';
const BASE_WIDTH = 420;
const BASE_HEIGHT = 620;

// Kích thước thực: thu nhỏ đều nếu màn hình thấp hơn 620px (laptop nhỏ, phóng to 125-150%).
let zoom = 1;
let width = BASE_WIDTH;
let height = BASE_HEIGHT;

function fitToScreen() {
  zoom = Math.min(1, (screen.getPrimaryDisplay().workArea.height - 8) / BASE_HEIGHT);
  width = Math.round(BASE_WIDTH * zoom);
  height = Math.round(BASE_HEIGHT * zoom);
}

let win = null;
let tray = null;
let quitting = false;
let muted = false;
let pinned = false;

// Dữ liệu người dùng nằm ở đường dẫn không dấu, giữ nguyên giữa các lần chạy bản portable.
app.setPath('userData', process.env.BANTHO_USER_DATA || path.join(app.getPath('appData'), 'BanThoThanTai'));
app.setAppUserModelId('vn.thugian.banthothantai');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

const positionFile = () => path.join(app.getPath('userData'), 'window-position.json');

/** Vị trí đã lưu, hoặc null nếu chưa có / màn hình cũ không còn được kết nối. */
function loadPosition() {
  try {
    const { x, y } = JSON.parse(fs.readFileSync(positionFile(), 'utf8'));
    if (!Number.isInteger(x) || !Number.isInteger(y)) return null;
    const visible = screen.getAllDisplays().some(({ workArea: a }) =>
      x + width - 80 > a.x && x + 80 < a.x + a.width && y >= a.y - 10 && y + 60 < a.y + a.height);
    return visible ? { x, y } : null;
  } catch {
    return null;
  }
}

function savePosition() {
  if (!win) return;
  const [x, y] = win.getPosition();
  try {
    fs.writeFileSync(positionFile(), JSON.stringify({ x, y }));
  } catch (error) {
    console.warn('Không lưu được vị trí cửa sổ:', error.message);
  }
}

function defaultPosition() {
  const { workArea: a } = screen.getPrimaryDisplay();
  return { x: a.x + a.width - width - 24, y: Math.max(a.y, a.y + a.height - height - 24) };
}

function showWindow() {
  if (!win) return;
  win.show();
  win.focus();
}

function toggleWindow() {
  if (!win) return;
  if (win.isVisible()) win.hide();
  else showWindow();
}

function refreshTrayMenu() {
  if (!tray) return;
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: win?.isVisible() ? 'Ẩn bàn thờ' : 'Hiện bàn thờ', click: toggleWindow },
    { type: 'separator' },
    { label: 'Tắt tiếng nhanh', type: 'checkbox', checked: muted, click: () => win?.webContents.send('audio:set-muted', !muted) },
    { label: 'Ghim trên cùng', type: 'checkbox', checked: pinned, click: () => win?.webContents.send('window:set-pinned', !pinned) },
    { type: 'separator' },
    { label: 'Thoát', click: () => app.quit() }
  ]));
}

function createTray() {
  tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'tray.png')));
  tray.setToolTip(APP_TITLE);
  tray.on('click', toggleWindow);
  refreshTrayMenu();
}

function createWindow() {
  fitToScreen();
  win = new BrowserWindow({
    ...(loadPosition() || defaultPosition()),
    width,
    height,
    useContentSize: true,
    frame: false,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    show: false,
    title: APP_TITLE,
    icon: path.join(__dirname, 'icon.png'),
    backgroundColor: '#2a0d0a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      // Giữ nhịp mõ tự động đều đặn khi cửa sổ bị che hoặc nằm trong khay.
      backgroundThrottling: false
    }
  });

  win.webContents.on('did-finish-load', () => win?.webContents.setZoomFactor(zoom));
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (event) => event.preventDefault());

  const visibilityChanged = (visible) => {
    win?.webContents.send('window:visibility', visible);
    refreshTrayMenu();
  };
  win.on('show', () => visibilityChanged(true));
  win.on('hide', () => visibilityChanged(false));
  win.on('minimize', () => visibilityChanged(false));
  win.on('restore', () => visibilityChanged(true));
  win.on('moved', savePosition);
  win.on('close', (event) => {
    savePosition();
    // Alt+F4 / đóng từ taskbar: thu về khay, chỉ thoát hẳn qua nút ✕ hoặc menu "Thoát".
    if (!quitting) {
      event.preventDefault();
      win.hide();
    }
  });
  win.on('closed', () => { win = null; });

  win.once('ready-to-show', () => win.show());
  win.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
}

function registerIpc() {
  const updater = createUpdater((state) => win?.webContents.send('update:state', state));
  ipcMain.on('app:version', (event) => { event.returnValue = current; });
  ipcMain.on('update:check', (_event, quiet) => updater.check(quiet));
  ipcMain.on('update:install', (_event, version) => updater.install(version));
  ipcMain.on('window:pin', (_event, value) => {
    pinned = value;
    win?.setAlwaysOnTop(value, 'floating');
    refreshTrayMenu();
  });
  ipcMain.on('window:opacity', (_event, value) => {
    if (Number.isFinite(value)) win?.setOpacity(Math.min(1, Math.max(0.5, value)));
  });
  ipcMain.on('window:hide', () => win?.hide());
  ipcMain.on('app:quit', () => app.quit());
  ipcMain.on('audio:muted', (_event, value) => {
    muted = value;
    refreshTrayMenu();
  });
  ipcMain.handle('music:pick', async () => {
    const { canceled, filePaths } = await dialog.showOpenDialog(win, {
      title: 'Chọn nhạc thiền / kinh Phật',
      buttonLabel: 'Chọn',
      properties: ['openFile', 'multiSelections'],
      filters: [{ name: 'File âm thanh', extensions: ['mp3', 'm4a', 'wav', 'ogg', 'flac'] }]
    });
    if (canceled) return [];
    return filePaths.map((file) => ({ name: path.parse(file).name, url: pathToFileURL(file).href }));
  });
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', showWindow);
  app.on('before-quit', () => { quitting = true; });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    registerIpc();
    createWindow();
    createTray();
  });
}
