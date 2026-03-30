import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import { IUserDataFaceSearch } from '../main/face-embedding/types'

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

    contextBridge.exposeInMainWorld('faceEmbedding', {
      enable: () => ipcRenderer.invoke('enable-face-embedding'),
      disable: () => ipcRenderer.invoke('disable-face-embedding'),
      onNewFaceDetected: (cb: (data: IUserDataFaceSearch) => void) => {
        const handler = (_e: Electron.IpcRendererEvent, data: IUserDataFaceSearch) => cb(data)
        ipcRenderer.on('face:new-detected', handler)
        return () => ipcRenderer.removeListener('face:new-detected', handler)
      },
    })
  } catch (error) {
    console.error(error)
  }
}