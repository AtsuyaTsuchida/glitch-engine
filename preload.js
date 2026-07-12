const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('glitch', {
  // bytes: Uint8Array of the recorded WebM. Returns {status:'saved'|'canceled'|'error', path?, message?}
  saveRecording: (bytes) => ipcRenderer.invoke('save-recording', bytes)
});
