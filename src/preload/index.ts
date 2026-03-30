import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const api = {
  getDesktopSources: (options) =>
    ipcRenderer.invoke('jitsi-screen-sharing-get-sources', options),
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('electronAPI', api)
    contextBridge.exposeInMainWorld("device", {
      getId: () => ipcRenderer.invoke("getDeviceId")
    });

    contextBridge.exposeInMainWorld("micro", {
      start: () => ipcRenderer.invoke("start-mic"),
      stop: () => ipcRenderer.invoke("stop-mic"),
    });
  } catch (error) {
    console.error(error)
  }
}