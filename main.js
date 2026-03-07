const { app, BrowserWindow, Menu, shell, ipcMain, dialog, session } = require('electron');
const path = require('path');
const contextMenu = require('electron-context-menu');

// 右键菜单增强（复制链接、图片等）
contextMenu({
  showSaveImageAs: true,
  showInspectElement: true
});

let mainWindow;
let settingsWindow;

// 默认设置（可持久化到文件，这里简化使用内存）
let userSettings = {
  homepage: 'https://www.google.com',
  searchEngine: 'https://www.google.com/search?q='
};

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      webviewTag: true, // 允许使用 <webview> 标签
    },
    icon: path.join(__dirname, 'assets/icon.png')
  });

  // 加载主界面
  mainWindow.loadFile('index.html');

  // 处理新窗口打开事件（例如在新标签页打开）
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    // 让渲染进程处理新标签页
    mainWindow.webContents.send('new-tab', url);
    return { action: 'deny' };
  });

  // 处理外部链接（用默认浏览器打开）
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https:') || url.startsWith('http:')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  // 开发工具（可选，上线前注释掉）
  // mainWindow.webContents.openDevTools();

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // 创建应用菜单
  createMenu();
}

function createMenu() {
  const template = [
    {
      label: '文件',
      submenu: [
        {
          label: '新标签页',
          accelerator: 'CmdOrCtrl+T',
          click: () => mainWindow.webContents.send('new-tab')
        },
        {
          label: '新窗口',
          accelerator: 'CmdOrCtrl+N',
          click: () => {
            let win = new BrowserWindow({ width: 1200, height: 800 });
            win.loadFile('index.html');
          }
        },
        {
          label: '关闭标签页',
          accelerator: 'CmdOrCtrl+W',
          click: () => mainWindow.webContents.send('close-tab')
        },
        { type: 'separator' },
        {
          label: '退出',
          accelerator: 'CmdOrCtrl+Q',
          click: () => app.quit()
        }
      ]
    },
    {
      label: '编辑',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' }
      ]
    },
    {
      label: '视图',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    },
    {
      label: '历史',
      submenu: [
        {
          label: '后退',
          accelerator: 'CmdOrCtrl+[',
          click: () => mainWindow.webContents.send('go-back')
        },
        {
          label: '前进',
          accelerator: 'CmdOrCtrl+]',
          click: () => mainWindow.webContents.send('go-forward')
        }
      ]
    },
    {
      label: '书签',
      submenu: [
        {
          label: '书签管理器',
          click: () => mainWindow.webContents.send('show-bookmarks')
        }
      ]
    },
    {
      label: '设置',
      submenu: [
        {
          label: '偏好设置',
          accelerator: 'CmdOrCtrl+,',
          click: () => openSettings()
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

function openSettings() {
  if (settingsWindow) {
    settingsWindow.focus();
    return;
  }

  settingsWindow = new BrowserWindow({
    width: 800,
    height: 600,
    parent: mainWindow,
    modal: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    },
    icon: path.join(__dirname, 'assets/icon.png')
  });

  settingsWindow.loadFile('settings.html');

  settingsWindow.on('closed', () => {
    settingsWindow = null;
  });
}

// 处理来自渲染进程的 IPC 消息
ipcMain.handle('get-settings', () => {
  return userSettings;
});

ipcMain.on('save-settings', (event, newSettings) => {
  userSettings = { ...userSettings, ...newSettings };
  // 通知所有窗口设置已更新
  BrowserWindow.getAllWindows().forEach(win => {
    win.webContents.send('settings-updated', userSettings);
  });
});

ipcMain.on('download-item', (event, downloadItem) => {
  // 可以显示下载进度，这里简单记录
  console.log('Download started:', downloadItem);
});

// 当所有窗口关闭时退出应用（Windows/Linux）
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

app.whenReady().then(createWindow);