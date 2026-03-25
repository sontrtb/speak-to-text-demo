import { create } from 'zustand'

interface IUserSelectRoomLayout {
  userId: string;
  userName: string;
}

export interface UserSelectRoomLayoutState {
  userSelectRoomLayout?: IUserSelectRoomLayout
  setUserSelectRoomLayout: (userSelectRoomLayout: IUserSelectRoomLayout) => void
  clearUserSelectRoomLayout: () => void
}

const useUserSelectRoomLayout = create<UserSelectRoomLayoutState>((set) => ({
  userSelectRoomLayout: undefined,

  setUserSelectRoomLayout: (userSelectRoomLayout) =>
    set({ userSelectRoomLayout }),

  clearUserSelectRoomLayout: () =>
    set({ userSelectRoomLayout: undefined }),
}))

export default useUserSelectRoomLayout