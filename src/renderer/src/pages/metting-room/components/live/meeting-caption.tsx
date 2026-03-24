import { EActionNoti, useNotificationStore } from "@/stores/use-notification-store"
import { useEffect, useRef, useState } from "react"
import { useUserMeeting } from "../../providers/user-metting-provider"

function MeetingCaption() {
    const { subscribe } = useNotificationStore()
    const { members } = useUserMeeting()

    const [text, setText] = useState<{ text: string; name?: string }>()
    const timeoutRef = useRef<NodeJS.Timeout | null>(null)

    useEffect(() => {
        const unsubscribeBroadcastTranscription = subscribe(
            EActionNoti.BroadcastTranscription,
            (data) => {
                const user = members.find(m => m.userName === data.username)

                setText({
                    text: data.text ?? "",
                    name: user?.fullName ?? user?.userName
                })
            }
        )

        return () => {
            unsubscribeBroadcastTranscription()
        }
    }, [subscribe, members])

    useEffect(() => {
        if (!text) return

        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current)
        }

        timeoutRef.current = setTimeout(() => {
            setText(undefined)
        }, 10000)

        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current)
            }
        }
    }, [text])

    if (text?.text && text.text.length > 0) {
        return (
            <div
                className="absolute inset-0 pointer-events-none flex items-end justify-center z-50 bottom-24"
                aria-live="polite"
                aria-atomic="true"
            >
                <div className="px-4 py-2 rounded-lg bg-black/70 text-white text-center text-base max-w-[80vw]">
                    <span className="text-blue-300 font-semibold">
                        {text.name}
                    </span>
                    : {text.text}
                </div>
            </div>
        )
    }

    return null
}

export default MeetingCaption