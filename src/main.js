const { app, BrowserWindow, shell, session, ipcMain, dialog } = require('electron');
const path = require('node:path');

let mainWindow;
let allowClose = false;
let downloads = [];
let adBlockEnabled = true;
const registeredSessions = new WeakSet();

const blockedHosts = [
  'doubleclick.net', 'googlesyndication.com', 'googleadservices.com',
  'adservice.google.com', 'adnxs.com', 'taboola.com', 'outbrain.com',
  'scorecardresearch.com', 'hotjar.com', 'mixpanel.com', 'segment.io'
];

function isBlockedRequest(rawUrl) {
  if (!adBlockEnabled) return false;
  try {
    const host = new URL(rawUrl).hostname.toLowerCase();
    return blockedHosts.some(domain => host === domain || host.endsWith('.' + domain));
  } catch {
    return false;
  }
}

function registerSession(browserSession) {
  if (registeredSessions.has(browserSession)) return;
  registeredSessions.add(browserSession);
  browserSession.webRequest.onBeforeRequest({ urls: ['<all_urls>'] }, (details, callback) => {
    callback({ cancel: isBlockedRequest(details.url) });
  });
  browserSession.setPermissionRequestHandler((_webContents, _permission, callback) => callback(false));
  browserSession.on('will-download', (_event, item) => {
    const record = {
      id: Date.now() + Math.random(),
      filename: item.getFilename(),
      url: item.getURL(),
      received: item.getReceivedBytes(),
      total: item.getTotalBytes(),
      state: 'Загрузка',
      savePath: item.getSavePath()
    };
    downloads.unshift(record);
    const notify = () => {
      record.received = item.getReceivedBytes();
      record.total = item.getTotalBytes();
      record.savePath = item.getSavePath();
      if (item.isPaused()) record.state = 'Пауза';
      if (item.isCompleted()) record.state = item.getState() === 'completed' ? 'Готово' : 'Ошибка';
      if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('gx:downloads-updated', downloads);
    };
    item.on('updated', notify);
    item.once('done', notify);
    if (downloads.length > 50) downloads = downloads.slice(0, 50);
    notify();
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: '#09090c',
    title: 'VibeBrowser GX',
    autoHideMenuBar: true,
    show: false,
    icon: path.join(__dirname, '..', 'build', 'icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: true
    }
  });

  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.webContents.on('will-attach-webview', (event, webPreferences, params) => {
    webPreferences.nodeIntegration = false;
    webPreferences.contextIsolation = true;
    webPreferences.sandbox = true;
    webPreferences.webSecurity = true;
    const partition = params.partition || 'default';
    registerSession(session.fromPartition(partition));
    if (!/^https?:\/\//i.test(params.src || 'about:blank') && params.src !== 'about:blank') {
      event.preventDefault();
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('close', async (event) => {
    if (allowClose) return;
    event.preventDefault();
    const result = await dialog.showMessageBox(mainWindow, {
      type: 'question',
      buttons: ['Выйти', 'Остаться'],
      defaultId: 1,
      cancelId: 1,
      title: 'VibeBrowser GX',
      message: 'Вы действительно хотите выйти?',
      detail: 'Все открытые окна браузера будут закрыты.'
    });
    if (result.response === 0) {
      allowClose = true;
      mainWindow.close();
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));
}

ipcMain.handle('gx:open-downloads', async () => {
  const folder = app.getPath('downloads');
  await shell.openPath(folder);
  return folder;
});
ipcMain.handle('gx:get-downloads', () => downloads);
ipcMain.handle('gx:get-version', () => app.getVersion());
ipcMain.handle('gx:set-adblock', (_event, enabled) => {
  adBlockEnabled = Boolean(enabled);
  return adBlockEnabled;
});
ipcMain.handle('gx:open-external', (_event, url) => {
  if (typeof url === 'string' && /^https?:\/\//i.test(url)) return shell.openExternal(url);
  return false;
});

app.whenReady().then(() => {
  registerSession(session.defaultSession);
  registerSession(session.fromPartition('persist:vibe'));
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      allowClose = false;
      createWindow();
    }
  });

  setTimeout(async () => {
    try {
      const response = await fetch('https://api.github.com/repos/smerk3r/VibeBrowser/releases/latest', {
        headers: { 'Accept': 'application/vnd.github+json', 'User-Agent': 'VibeBrowser-GX' }
      });
      if (!response.ok) return;
      const release = await response.json();
      const latest = String(release.tag_name || '').replace(/^v/, '');
      const current = app.getVersion();
      if (latest && latest !== current && mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('gx:update-available', {
          version: latest,
          url: release.html_url || 'https://github.com/smerk3r/VibeBrowser/releases'
        });
      }
    } catch {
      // Update checks are best-effort; browsing must work offline.
    }
  }, 4500);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
