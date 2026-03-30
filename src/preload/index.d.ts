import { ElectronAPI } from '@electron-toolkit/preload'
import { OnNewFaceDetected } from "../main/face-embedding/types";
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

    faceEmbedding: {
      enable: () => Promise<void>,
      disable: () => Promise<void>,
      /** Đăng ký listener; trả về hàm gỡ listener. */
      onNewFaceDetected: (listener: OnNewFaceDetected) => () => void
    }
  }
}