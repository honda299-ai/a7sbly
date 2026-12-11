const { app, BrowserWindow, shell, Menu } = require('electron');
const APP_URL = 'https://a7sbly.com/index-ar.html';
const AUTH_HOSTS = ['accounts.google.com', 'firebaseapp.com', 'a7sbly.com', 'google.com'];

function isAuthHost(u) {
  try { const h = new URL(u).hostname; return AUTH_HOSTS.some(d => h === d || h.endsWith('.' + d)); }
  catch { return false; }
}

function createWindow() {
  Menu.setApplicationMenu(null);
  const win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 420, minHeight: 600,
    backgroundColor: '#090a0f', autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true }
  });
  // Google يرفض تسجيل الدخول داخل "Electron"، فنستخدم هوية متصفح عادية
  const ua = win.webContents.userAgent.replace(/\s?Electron\/[\d.]+/, '').replace(/\s?a7sbly-desktop\/[\d.]+/, '');
  win.webContents.setUserAgent(ua);

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (isAuthHost(url)) return { action: 'allow' };
    shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('did-fail-load', (_e, code, _d, _u, isMain) => {
    if (isMain && code !== -3) win.loadFile('offline.html');
  });
  win.loadURL(APP_URL);
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
