import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';


export interface IDeviceStore {
    roomId?: string;
    deviceId?: string
}

export interface DeviceState {
    deviceInfor: IDeviceStore | null;
    setDeviceInfor: (user: IDeviceStore | null) => void;
    clearDeviceInfor: () => void;
}

export const useDeviceInforStore = create<DeviceState>()(
    persist(
        (set) => ({
            deviceInfor: null,
            setDeviceInfor: (deviceInfor) => set({ deviceInfor }),
            clearDeviceInfor: () => set({ deviceInfor: null }),
        }),
        {
            name: 'device-infor-store',
            storage: createJSONStorage(() => localStorage),
        }
    )
);