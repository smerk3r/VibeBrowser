const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('vibe', {
  version: '1.0.0'
});