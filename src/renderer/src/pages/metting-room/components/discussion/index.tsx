import MessageList from "./message-list"
import MessageInput from "./message-input"
import { useQuery } from "@tanstack/react-query"
import { listMessage } from "@/apis/message"
import type { IMessage } from "@/apis/message";
import { useMeeting } from "../../providers/metting-provider"
import { useUserStore } from "@/stores/useUserStore"
import keyQuery from "@/apis/keyQuery"
import { useEffect, useState } from "react"
import { EActionNoti, useNotificationStore } from "@/stores/use-notification-store"
import { inforToast } from "@/lib/toast"
import { cn } from "@/lib/utils";

interface IDiscussion {
    isMini?: boolean
}

function Discussion(props: IDiscussion) {
    const { isMini } = props

    const { meeting } = useMeeting()
    const { user } = useUserStore()

    const [messages, setMessages] = useState<IMessage[]>([])

    const listMessageQuery = useQuery({
        queryFn: () => listMessage({
            senderUserId: user?.accountInfo.userName ?? "",
            meetingId: meeting.id,
            receiverUserId: ""
        }),
        queryKey: [keyQuery.listMessage, meeting.id]
    })
    const listMessageInit = listMessageQuery.data?.data

    useEffect(() => {
        setMessages(listMessageInit ?? [])
    }, [listMessageInit])

    // handle mess realtime
    const { subscribe } = useNotificationStore()

    useEffect(() => {
        const unsubscribeSendMessage = subscribe(EActionNoti.SendMessage, (data) => {
            if (!isMini) {
                inforToast(`${data.username}: ${data.messageText}`)
            }
            const newMess: IMessage = {
                id: new Date().getTime().toString(),
                createDate: new Date(),
                messageText: data.messageText ?? "",
                senderUserId: data.senderUserId ?? "",
                user: {
                    fullName: data.username ?? "",
                    userName: data.username ?? "",
                },
            }
            setMessages(prev => {
                if (prev.some(m => m.id === newMess.id)) {
                    return prev
                }

                return [...prev, newMess]
            })
        })

        return () => {
            unsubscribeSendMessage()
        }
    }, [subscribe])

    return (
        <div className={cn("flex justify-center", !isMini && "mt-4")}>
            <div className="w-4xl">
                <div className="flex-1">
                    <MessageList messages={messages} isMini={isMini} />
                </div>
                <MessageInput isMini={isMini} />
            </div>
        </div>
    )
}

export default Discussion