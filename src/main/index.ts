import { app, BrowserWindow, Menu, shell } from 'electron'
import { join } from 'path'
import { readFileSync } from 'fs'
import { FileService } from './file-service'
import { registerIpcHandlers } from './ipc-handlers'
import { buildMenu } from './menu'

const fileService = new FileService()
let mainWindow: BrowserWindow | null = null
let splashWindow: BrowserWindow | null = null

function getSplashPath(): string {
  // In dev, resources is at project root; in production, it's in app.asar
  const isDev = !!process.env['ELECTRON_RENDERER_URL']
  if (isDev) {
    return join(__dirname, '../../resources/splash.html')
  }
  return join(process.resourcesPath, 'splash.html')
}

function createSplashWindow(): BrowserWindow {
  const splash = new BrowserWindow({
    width: 460,
    height: 380,
    frame: false,
    transparent: true,
    resizable: false,
    alwaysOnTop: true,
    center: true,
    skipTaskbar: true,
    hasShadow: true,
    roundedCorners: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  })

  // Load splash HTML with embedded image
  const splashPath = getSplashPath()
  try {
    const html = readFileSync(splashPath, 'utf-8')
    splash.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`)
  } catch {
    // Fallback: simple text splash if file not found
    splash.loadURL(
      `data:text/html;charset=utf-8,${encodeURIComponent(
        '<html><body style="background:#0a0a0f;color:#fff;display:flex;align-items:center;justify-content:center;height:100vh;font-family:system-ui;-webkit-app-region:drag"><h1>Julian Own Markdown Editor</h1></body></html>'
      )}`
    )
  }

  return splash
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 15, y: 15 },
    show: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  const menu = buildMenu(mainWindow)
  Menu.setApplicationMenu(menu)

  if (process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  registerIpcHandlers(fileService)

  // Show splash first
  splashWindow = createSplashWindow()

  // Create main window in background
  createWindow()

  // After 2.5s, close splash and show main window
  setTimeout(() => {
    if (splashWindow && !splashWindow.isDestroyed()) {
      splashWindow.close()
      splashWindow = null
    }
    mainWindow?.show()
  }, 2500)

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
      mainWindow?.show()
    }
  })
})

app.on('window-all-closed', () => {
  fileService.stopWatching()
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
