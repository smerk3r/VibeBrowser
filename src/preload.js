const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('vibe', {
  getVersion: () => ipcRenderer.invoke('gx:get-version'),
  getDownloads: () => ipcRenderer.invoke('gx:get-downloads'),
  openDownloads: () => ipcRenderer.invoke('gx:open-downloads'),
  setAdBlock: (enabled) => ipcRenderer.invoke('gx:set-adblock', enabled),
  openExternal: (url) => ipcRenderer.invoke('gx:open-external', url),
  onDownloadsUpdated: (callback) => {
    if (typeof callback !== 'function') return;
    ipcRenderer.on('gx:downloads-updated', (_event, items) => callback(items));
  },
  onUpdateAvailable: (callback) => {
    if (typeof callback !== 'function') return;
    ipcRenderer.on('gx:update-available', (_event, update) => callback(update));
  }
});
