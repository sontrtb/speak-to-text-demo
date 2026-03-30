import { create } from 'zustand'

interface IUserSelectWelcomeScreen {
  userName: string;
  timeStart: number
}


export interface UserSelectWelcomeScreenState {
  userSelectWelcomeScreen: IUserSelectWelcomeScreen[]
  setUserSelectWelcomeScreen: (userSelectWelcomeScreen: IUserSelectWelcomeScreen[]) => void
  upsertUserSelectWelcomeScreen: (payload: IUserSelectWelcomeScreen) => void
  removeExpiredUserSelectWelcomeScreen: (maxAgeMs?: number) => void
  clearUserSelectWelcomeScreen: () => void
}

const useUserSelectWelcomeScreen = create<UserSelectWelcomeScreenState>((set) => ({
  userSelectWelcomeScreen: [],

  setUserSelectWelcomeScreen: (userSelectWelcomeScreen) =>
    set({ userSelectWelcomeScreen }),

  upsertUserSelectWelcomeScreen: (payload) => {
    set((state) => {
      const existedIndex = state.userSelectWelcomeScreen.findIndex(
        (u) => u.userName === payload.userName,
      )

      // Nếu user đã có trong danh sách thì chỉ cập nhật lại `timeStart`
      if (existedIndex >= 0) {
        return {
          userSelectWelcomeScreen: state.userSelectWelcomeScreen.map((u, idx) =>
            idx === existedIndex ? payload : u,
          ),
        }
      }

      // Đưa mới vào đầu để hiển thị “mới nhất” trước
      return { userSelectWelcomeScreen: [payload, ...state.userSelectWelcomeScreen] }
    })
  },

  removeExpiredUserSelectWelcomeScreen: (maxAgeMs = 30_000) => {
    set((state) => {
      const now = Date.now()

      return {
        userSelectWelcomeScreen: state.userSelectWelcomeScreen.filter(
          (u) => now - u.timeStart <= maxAgeMs,
        ),
      }
    })
  },

  clearUserSelectWelcomeScreen: () =>
    set({ userSelectWelcomeScreen: [] }),
}))

export default useUserSelectWelcomeScreen