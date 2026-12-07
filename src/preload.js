const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('vibe', {
  openExternal: (url) => ipcRenderer.invoke('vibe:open-external', url),
  checkUpdates: () => ipcRenderer.invoke('vibe:check-updates')
});
