import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export interface IAccountUser {
    userName?: string;
    fullName?: string;
    phone: string;
    email: string;
    address: string;
    orgId: string;
    titleCode: string | null;
    faceId: string;
    accountGroups: string[] | null;
    rights: string[] | null;
    isActive: boolean;
    avatarFileId?: string;
    title?: {
        name?: string
    }
}

export interface IUserStore {
    accessToken: string;
    expireDate: Date;
    accountInfo: IAccountUser;
}

export interface AuthState {
    user: IUserStore | null;
    setUser: (user: IUserStore | null) => void;
    clearUser: () => void;
}

export const useUserStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            setUser: (user) => set({ user }),
            clearUser: () => set({ user: null }),
        }),
        {
            name: 'user-store',
            storage: createJSONStorage(() => localStorage),
        }
    )
);