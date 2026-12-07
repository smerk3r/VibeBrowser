const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('vibe', {
  version: '1.0.0',
  openDownloads: () => ipcRenderer.invoke('open-downloads-folder')
});