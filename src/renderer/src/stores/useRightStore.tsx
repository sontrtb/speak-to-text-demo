import type { EManagerMeeting } from '@/apis/auth';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface RightState {
    right: EManagerMeeting[];
    setRight: (right: EManagerMeeting[]) => void;
    clearRight: () => void;
}

export const useRightStore = create<RightState>()(
    persist(
        (set) => ({
            right: [],
            setRight: (right) => set({ right }),
            clearRight: () => set({ right: [] }),
        }),
        {
            name: 'right-store',
            storage: createJSONStorage(() => localStorage),
        }
    )
);