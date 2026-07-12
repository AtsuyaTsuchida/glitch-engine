const { app, BrowserWindow, Menu, dialog, shell, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

// Path to the bundled ffmpeg binary (handle asar-packed app)
const ffmpegPath = require('ffmpeg-static').replace('app.asar', 'app.asar.unpacked');

// Allow autoplay of media without a user gesture (we drive playback ourselves)
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

let win;

function createWindow() {
  win = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#0a0b10',
    title: 'Glitch Engine',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  win.loadFile('index.html');
}

// Receive recorded WebM bytes, transcode to H.264 MP4, save where the user chooses.
ipcMain.handle('save-recording', async (event, bytes) => {
  const win = BrowserWindow.getFocusedWindow() || BrowserWindow.getAllWindows()[0];
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const defaultName = `glitch_${stamp}.mp4`;

  const savePath = dialog.showSaveDialogSync(win, {
    title: 'MP4を書き出し',
    defaultPath: path.join(app.getPath('videos') || app.getPath('downloads'), defaultName),
    filters: [{ name: 'MP4 Video', extensions: ['mp4'] }]
  });
  if (!savePath) return { status: 'canceled' };

  // stage the incoming WebM to a temp file
  const tmpWebm = path.join(app.getPath('temp'), `glitch_${Date.now()}.webm`);
  fs.writeFileSync(tmpWebm, Buffer.from(bytes));

  try {
    await new Promise((resolve, reject) => {
      const args = [
        '-y', '-i', tmpWebm,
        // force even dimensions (yuv420p / libx264 requirement)
        '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2',
        '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium',
        '-c:a', 'aac', '-b:a', '192k',
        '-movflags', '+faststart',
        savePath
      ];
      const ff = spawn(ffmpegPath, args);
      let err = '';
      ff.stderr.on('data', d => { err += d.toString(); });
      ff.on('error', reject);
      ff.on('close', code => code === 0 ? resolve() : reject(new Error(err.slice(-800) || ('ffmpeg exit ' + code))));
    });
    fs.unlink(tmpWebm, () => {});
    shell.showItemInFolder(savePath);
    return { status: 'saved', path: savePath };
  } catch (e) {
    fs.unlink(tmpWebm, () => {});
    return { status: 'error', message: String(e.message || e) };
  }
});

const menu = Menu.buildFromTemplate([
  { label: app.name, submenu: [{ role: 'about' }, { type: 'separator' }, { role: 'quit' }] },
  {
    label: 'ファイル',
    submenu: [
      { label: '動画を開く…', accelerator: 'CmdOrCtrl+O',
        click: () => win && win.webContents.executeJavaScript("document.getElementById('file').click()") },
      { type: 'separator' },
      { role: 'close' }
    ]
  },
  {
    label: '表示',
    submenu: [
      { role: 'togglefullscreen' },
      { role: 'reload' },
      { role: 'toggleDevTools' },
      { type: 'separator' },
      { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }
    ]
  },
  { role: 'windowMenu' }
]);
Menu.setApplicationMenu(menu);

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
