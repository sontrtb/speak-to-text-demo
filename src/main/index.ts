import {
  app,
  shell,
  BrowserWindow,
  ipcMain,
  desktopCapturer,
  systemPreferences,
  dialog,
  screen,
} from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { machineIdSync } from "node-machine-id";
import { RtAudio } from "audify";

let screenPermissionDialogShown = false

let rtAudio: RtAudio | null = null;

ipcMain.handle("start-mic", async () => {
  if (rtAudio) return;

  try {
    rtAudio = new RtAudio();

    const devices = rtAudio.getDevices()

    const inputDeviceId = rtAudio.getDefaultInputDevice();
    const outputDeviceId = rtAudio.getDefaultOutputDevice();

    const inputInfo = devices.find(d => d.id === inputDeviceId)
    const outputInfo = devices.find(d => d.id === outputDeviceId)

    const sampleRate = 48000;

    const inputChannels = inputInfo?.inputChannels || 1
    const outputChannels = outputInfo?.inputChannels || 2

    rtAudio.openStream(
      { deviceId: outputDeviceId, nChannels: outputChannels, firstChannel: 0 },
      { deviceId: inputDeviceId, nChannels: inputChannels, firstChannel: 0 },
      0x2,
      sampleRate,
      512,
      "MicLoopback",
      (pcm) => {
       rtAudio?.write(pcm)
      },
      () => {},
    );

    rtAudio.start();
  } catch (err) {
    console.error("start-mic error:", err);
    rtAudio = null;
    throw err;
  }
});

ipcMain.handle("stop-mic", () => {
  if (rtAudio) {
    rtAudio.stop();
    rtAudio.closeStream();
    rtAudio = null;
  }
});

ipcMain.handle('jitsi-screen-sharing-get-sources', async (_event, options) => {
  if (process.platform === 'darwin') {
    const status = systemPreferences.getMediaAccessStatus('screen')
    if (status !== 'granted') {
      if (!screenPermissionDialogShown) {
        screenPermissionDialogShown = true
        dialog.showMessageBox({
          type: 'warning',
          title: 'Screen Recording Permission Required',
          message:
            'This app needs Screen Recording permission to share your screen.\n\nPlease go to System Settings → Privacy & Security → Screen Recording and enable this app, then restart.',
          buttons: ['Open System Settings', 'Cancel'],
          defaultId: 0
        }).then(({ response }) => {
          if (response === 0) {
            shell.openExternal(
              'x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture'
            )
          }
        })
      }
      throw new Error('Screen recording permission not granted.')
    }
  }

  const sources = await desktopCapturer.getSources(options)

  return sources.map((item) => ({
    ...item,
    thumbnail: {
      dataUrl: item.thumbnail.toDataURL()
    }
  }))
})

function createMainWindow(): void {

  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    fullscreen: false,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
    if (is.dev) {
      mainWindow.webContents.openDevTools()
    }
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  // if (process.env.VITE_MODE === 'app') {
  // mainWindow.webContents.setAudioMuted(true)
  // }
}

function createSecondaryWindow(secondWindow: BrowserWindow): void {
  secondWindow.on('ready-to-show', () => {
    secondWindow.show()
  })

  secondWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    // HashRouter expects query params after the hash fragment
    secondWindow.loadURL(`${process.env['ELECTRON_RENDERER_URL']}#/?isSecondScreen=true`)
  } else {
    // In production, also pass the flag via the hash so HashRouter can read it
    secondWindow.loadFile(join(__dirname, '../renderer/index.html'), {
      hash: '/?isSecondScreen=true'
    })
  }
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {

  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // IPC test
  ipcMain.on('ping', () => console.log('pong'))

  ipcMain.handle('getDeviceId', () => {
    return machineIdSync()
  })

  createMainWindow()

  // màn hình phụ
  const displays = screen.getAllDisplays()

  const externalDisplay = displays?.find(d => d.bounds.x !== 0) || displays[1]
  if (externalDisplay) {
    const { x, y, width, height } = externalDisplay.bounds

    const secondWindow = new BrowserWindow({
      x,
      y,
      width,
      height,
      fullscreen: true,
      frame: false
    })
    createSecondaryWindow(secondWindow)
  }

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on("before-quit", () => {
  if (rtAudio) {
    rtAudio.stop();
    rtAudio.closeStream();
    rtAudio = null;
  }
})