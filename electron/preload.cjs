const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('evhamDesktop', {
  isElectron: true,
  platform: process.platform,
  versions: {
    electron: process.versions.electron,
    node: process.versions.node
  }
});
