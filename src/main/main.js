'use strict';
const { app, BrowserWindow, Tray, Menu, ipcMain, dialog, nativeImage, screen } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { createUpdater, current } = require('./updater.js');
const geometry = require('./geometry.js');

const APP_TITLE = 'Bàn Thờ Thần Tài - Ông Địa Thư Giãn';
const SIZES = [['Nhỏ', 60], ['Vừa', 80], ['Chuẩn', 100], ['Lớn', 130]];
const CORNERS = [['Trên trái', 'top-left'], ['Trên phải', 'top-right'], ['Dưới trái', 'bottom-left'], ['Dưới phải', 'bottom-right']];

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

/** Vị trí và cỡ đã lưu; lần đầu, hoặc khi màn hình cũ không còn được kết nối, thì nằm ở góc dưới phải. */
function initialBounds() {
  let saved = {};
  try {
    saved = JSON.parse(fs.readFileSync(positionFile(), 'utf8')) || {};
  } catch {
    // chưa có file hoặc file hỏng: dùng mặc định
  }
  const { x, y } = saved;
  const wanted = Number.isFinite(saved.scale) ? saved.scale : 1;
  const scaleIn = (area) => geometry.clamp(wanted, geometry.MIN_SCALE, geometry.maxScale(area));
  if (Number.isInteger(x) && Number.isInteger(y)) {
    for (const { workArea: a } of screen.getAllDisplays()) {
      const size = geometry.sizeAt(scaleIn(a));
      if (x + size.width - 80 > a.x && x + 80 < a.x + a.width && y >= a.y - 10 && y + 60 < a.y + a.height) return { x, y, ...size };
    }
  }
  const { workArea: a } = screen.getPrimaryDisplay();
  const size = geometry.sizeAt(scaleIn(a));
  return { x: a.x + a.width - size.width - 24, y: Math.max(a.y, a.y + a.height - size.height - 24), ...size };
}

function currentScale() {
  const [width, height] = win.getContentSize();
  return Math.min(width / geometry.BASE.width, height / geometry.BASE.height);
}

let saveTimer = null;
function savePosition() {
  clearTimeout(saveTimer);
  if (!win || win.isMinimized()) return;
  const [x, y] = win.getPosition();
  try {
    fs.writeFileSync(positionFile(), JSON.stringify({ x, y, scale: Number(currentScale().toFixed(3)) }));
  } catch (error) {
    console.warn('Không lưu được vị trí cửa sổ:', error.message);
  }
}
function saveSoon() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(savePosition, 400);
}

/** Phóng nội dung theo cỡ cửa sổ để bàn thờ luôn vừa khít. */
function applyScale() {
  if (!win || win.isMinimized()) return;
  const scale = currentScale();
  win.webContents.setZoomFactor(scale);
  win.webContents.send('window:size', Math.round(scale * 100));
}

const workArea = () => screen.getDisplayMatching(win.getBounds()).workArea;
const setSize = (percent) => win?.setBounds(geometry.resized(win.getBounds(), percent / 100, workArea()));
const moveToCorner = (corner) => win?.setBounds(geometry.cornered(win.getBounds(), corner, workArea()));

// Đang kéo mép hoặc góc nào để đổi cỡ, tính từ chỗ con trỏ lúc bắt đầu.
let grip = null;
function startGrip(edge) {
  if (win) grip = { edge, bounds: win.getBounds(), from: screen.getCursorScreenPoint(), area: workArea() };
}
function moveGrip() {
  if (!win || !grip) return;
  const { x, y } = screen.getCursorScreenPoint();
  win.setBounds(geometry.dragged(grip.bounds, grip.edge, x - grip.from.x, y - grip.from.y, grip.area));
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
    { label: 'Kích thước', submenu: SIZES.map(([label, percent]) => ({ label: `${label} (${percent}%)`, click: () => setSize(percent) })) },
    { label: 'Đưa vào góc', submenu: CORNERS.map(([label, corner]) => ({ label, click: () => moveToCorner(corner) })) },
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
  const bounds = initialBounds();
  win = new BrowserWindow({
    ...bounds,
    minWidth: geometry.sizeAt(geometry.MIN_SCALE).width,
    minHeight: geometry.sizeAt(geometry.MIN_SCALE).height,
    maxWidth: geometry.sizeAt(geometry.MAX_SCALE).width,
    maxHeight: geometry.sizeAt(geometry.MAX_SCALE).height,
    frame: false,
    resizable: true,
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

  win.setBounds(bounds); // Windows có thể trừ hao phần khung khi tạo cửa sổ
  if (process.platform === 'win32') {
    // setAspectRatio trên Windows tính lẫn phần khung ẩn nên lệch 16px; tự giữ tỷ lệ khi kéo mép.
    win.on('will-resize', (event, _bounds, { edge }) => {
      event.preventDefault();
      if (grip?.edge !== edge) startGrip(edge);
      moveGrip();
    });
    win.on('resized', () => { grip = null; });
  } else {
    win.setAspectRatio(geometry.BASE.width / geometry.BASE.height);
  }
  win.webContents.on('did-finish-load', applyScale);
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
  win.on('resize', () => {
    applyScale();
    saveSoon();
  });
  win.on('move', saveSoon);
  if (process.platform === 'win32') { // hệ khác phát 'moved' cả khi đang kéo dở
    win.on('moved', () => {
      const before = win.getBounds();
      const after = geometry.snapped(before, workArea());
      if (after.x !== before.x || after.y !== before.y) win.setBounds(after);
    });
  }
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
  ipcMain.on('window:size', (_event, percent) => {
    if (Number.isFinite(percent)) setSize(percent);
  });
  ipcMain.on('window:corner', (_event, corner) => {
    if (CORNERS.some(([, name]) => name === corner)) moveToCorner(corner);
  });
  ipcMain.on('window:grip', (_event, edge) => { // tên góc hoặc mép khi bắt đầu kéo, null khi thả
    if (edge === 'top' || CORNERS.some(([, name]) => name === edge)) startGrip(edge);
    else grip = null;
  });
  ipcMain.on('window:grip-move', moveGrip);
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
