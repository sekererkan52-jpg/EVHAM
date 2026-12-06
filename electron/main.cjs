const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');
const net = require('net');
const { pathToFileURL } = require('url');

let mainWindow = null;
let serverPort = 5055;

function findFreePort(startPort = 5055) {
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.listen(startPort, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
    srv.on('error', () => {
      resolve(findFreePort(startPort + 1));
    });
  });
}

async function startEmbeddedServer() {
  serverPort = await findFreePort(5055);
  process.env.PORT = String(serverPort);

  const serverEntry = path.join(__dirname, '..', 'server', 'index.js');
  await import(pathToFileURL(serverEntry).href);

  // Wait briefly until HTTP server accepts connections
  for (let i = 0; i < 20; i++) {
    const ok = await new Promise((res) => {
      const sock = net.createConnection({ host: '127.0.0.1', port: serverPort }, () => {
        sock.end();
        res(true);
      });
      sock.on('error', () => res(false));
    });
    if (ok) return;
    await new Promise((r) => setTimeout(r, 150));
  }
}

function buildAppMenu() {
  const template = [
    {
      label: 'EVHAM',
      submenu: [
        { label: 'Yenile', accelerator: 'CmdOrCtrl+R', click: () => mainWindow?.reload() },
        { label: 'Tam Ekran', accelerator: 'F11', role: 'togglefullscreen' },
        { type: 'separator' },
        { label: 'Çıkış', accelerator: 'Alt+F4', role: 'quit' }
      ]
    },
    {
      label: 'Görünüm',
      submenu: [
        { role: 'zoomIn', label: 'Yakınlaştır' },
        { role: 'zoomOut', label: 'Uzaklaştır' },
        { role: 'resetZoom', label: 'Normal Boyut' },
        { type: 'separator' },
        { role: 'toggleDevTools', label: 'Geliştirici Araçları' }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

async function createWindow() {
  await startEmbeddedServer();
  buildAppMenu();

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 680,
    title: 'EVHAM // Cyber Threat & Outage Terminal',
    icon: path.join(__dirname, '..', 'build', 'icon.ico'),
    backgroundColor: '#030712',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Open external URLs (news, NVD, RIPE, status pages) in user's default browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url) && !url.startsWith(`http://127.0.0.1:${serverPort}`)) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  await mainWindow.loadURL(`http://127.0.0.1:${serverPort}/`);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(createWindow).catch((err) => {
    console.error('[EVHAM Electron] Startup error:', err);
    app.quit();
  });

  app.on('window-all-closed', () => {
    app.quit();
  });
}
