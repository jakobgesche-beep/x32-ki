const { app, BrowserWindow, shell } = require('electron')
const path = require('path')
const { spawn } = require('child_process')

const isDev = process.env.NODE_ENV === 'development'
const NEXT_PORT = 3000

let mainWindow
let nextProcess

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    icon: path.join(__dirname, '../public/icon.png'),
  })

  const url = isDev
    ? `http://localhost:${NEXT_PORT}`
    : `http://localhost:${NEXT_PORT}`

  mainWindow.loadURL(url)

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })
}

function startNextServer() {
  if (isDev) return

  nextProcess = spawn('node', [path.join(__dirname, '../node_modules/.bin/next'), 'start'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(NEXT_PORT) },
  })
}

app.whenReady().then(() => {
  startNextServer()
  // kurz warten damit Next.js hochfährt
  setTimeout(createWindow, isDev ? 0 : 3000)

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (nextProcess) nextProcess.kill()
  if (process.platform !== 'darwin') app.quit()
})
