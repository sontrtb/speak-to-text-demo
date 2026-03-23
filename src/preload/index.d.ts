import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI
    api: unknown

    electronAPI: {
      getDesktopSources: (options: any) => Promise<any[]>
    }

    device: {
      getId: () => Promise<string>
    }

    micro: {
      start: () => Promise<void>,
      stop: () => Promise<void>
    }
  }
}