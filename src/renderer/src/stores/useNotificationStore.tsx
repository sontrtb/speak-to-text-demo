import type { ESyncParticipantStateAction } from '@/apis/meeting'
import { create } from 'zustand'

export enum EActionNoti {
  RaiseHand = 0,
  ToggleVideo = 1,
  ToggleAudio = 2,
  SendMessage = 3,
  StartMeeting = 4,
  EndMeeting = 5,
  StartRecord = 6,
  EndRecord = 7,
  UploadFile = 8,
  IntoTheMeeting = 9,
  ExitTheMeeting = 10,
  CreateMeetingVote = 11,
  StartVoting = 12,
  EndVoting = 13,
  KickParticipant = 14,
  ControlParticipant = 15,
  SyncParticipantState = 16,
  ToggleAllMedia = 17,
  UpdateExcalidraw = 18,
  DeleteExcalidraw = 19,
  BroadcastTranscription = 20,
}

export interface INotificationData {
  username?: string
  usernames?: string[]
  action: EActionNoti
  message: string

  controlType?: ESyncParticipantStateAction
  value?: boolean
  text?: string

  meetingId?: string;
  messageText?: string;
  timestamp?: Date;
  senderUserId?: string;

  controlAction?: ESyncParticipantStateAction

  mediaType?: ESyncParticipantStateAction

  voteId?: string
}

type Handler = (data: INotificationData) => void

interface NotificationState {
  handlers: Partial<Record<EActionNoti, Set<Handler>>>

  subscribe: (action: EActionNoti, handler: Handler) => () => void
  emit: (data: INotificationData) => void
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  handlers: {},

  subscribe: (action, handler) => {
    set((state) => {
      const current = state.handlers[action] ?? new Set()
      current.add(handler)

      return {
        handlers: {
          ...state.handlers,
          [action]: current,
        },
      }
    })

    return () => {
      set((state) => {
        const current = state.handlers[action]
        current?.delete(handler)

        return {
          handlers: {
            ...state.handlers,
            [action]: current,
          },
        }
      })
    }
  },

  emit: (data) => {
    const listeners = get().handlers[data.action]
    listeners?.forEach((handler) => handler(data))
  },
}))