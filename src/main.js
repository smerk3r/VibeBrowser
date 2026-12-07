const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('node:path');
const iconPath = path.join(__dirname, '..', 'assets', 'icon.ico');

const GITHUB_REPO = 'smerk3r/VibeBrowser';
const GITHUB_RELEASES_API = 'https://api.github.com/repos/' + GITHUB_REPO + '/releases/latest';

function parseVersion(value) {
  const match = String(value || '').trim().replace(/^v/i, '').match(/^(\d+)\.(\d+)(?:\.(\d+))?/);
  return match ? match.slice(1, 4).map(n => Number(n || 0)) : null;
}
function isNewerVersion(latest, current) {
  const a = parseVersion(latest), b = parseVersion(current);
  if (!a || !b) return false;
  for (let i = 0; i < 3; i++) { if (a[i] > b[i]) return true; if (a[i] < b[i]) return false; }
  return false;
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 900, minHeight: 620,
    backgroundColor: '#0b0d16', title: 'VibeBrowser GX', icon: iconPath, autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true, webviewTag: true
    }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
}

ipcMain.handle('vibe:check-updates', async () => {
  try {
    const response = await fetch(GITHUB_RELEASES_API, {
      headers: { 'Accept': 'application/vnd.github+json', 'User-Agent': 'VibeBrowser-GX-Updater' },
      signal: AbortSignal.timeout(8000)
    });
    if (response.status === 404) return { ok: true, updateAvailable: false, currentVersion: app.getVersion(), message: 'Релизов пока нет' };
    if (!response.ok) throw new Error('GitHub ответил: ' + response.status);
    const release = await response.json();
    const latestVersion = String(release.tag_name || '').replace(/^v/i, '');
    const currentVersion = app.getVersion();
    return {
      ok: true,
      updateAvailable: isNewerVersion(latestVersion, currentVersion),
      currentVersion, latestVersion,
      releaseName: release.name || ('VibeBrowser GX ' + latestVersion),
      notes: String(release.body || '').slice(0, 5000),
      url: release.html_url,
      publishedAt: release.published_at || null
    };
  } catch (error) {
    return { ok: false, currentVersion: app.getVersion(), error: error.message || 'Не удалось проверить обновления' };
  }
});

ipcMain.handle('vibe:open-external', async (_event, url) => {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' && parsed.hostname === 'github.com') {
      await shell.openExternal(parsed.toString());
      return true;
    }
  } catch {}
  return false;
});

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
