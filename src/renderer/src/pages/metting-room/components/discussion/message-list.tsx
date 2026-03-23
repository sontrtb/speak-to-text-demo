import type { IMessage } from "@/apis/message"
import { cn } from "@/lib/utils"
import { useUserStore } from "@/stores/useUserStore"
import moment from "moment"
import { useEffect, useRef } from "react"
import userIconDefault from "@/assets/img/user_icon.png"

interface IMessageList {
  messages: IMessage[];
  isMini?: boolean
}

function MessageList(props: IMessageList) {
  const { messages, isMini } = props;

  const { user } = useUserStore()
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  return (
    <div className={cn(
      "w-full overflow-scroll hide-scrollbar",
      isMini ? "h-[calc(65vh-320px)] space-y-3" : "h-[calc(100vh-270px)] space-y-6"
    )}>
      {messages.map((msg) => {
        const isMe = msg.user?.userName === user?.accountInfo.userName

        const avatar = msg.user?.avatarFileId
          ? `${import.meta.env.VITE_API_URL}/File/Image/${msg.user?.avatarFileId}`
          : userIconDefault

        return (
          <div
            key={msg.id}
            className={`flex gap-3 ${isMe ? "justify-end" : "justify-start"}`}
          >
            {/* Avatar bên trái (người khác) */}
            {!isMe && !isMini && (
              <img
                src={avatar}
                alt={msg.user?.fullName ?? "avatar"}
                className="w-8 h-8 rounded-full object-cover shrink-0"
              />
            )}

            <div className={`max-w-[70%] ${isMe ? "text-right" : ""}`}>
              <div
                className={`flex items-center gap-2 mb-1 text-sm ${
                  isMe ? "justify-end" : "justify-start"
                }`}
              >
                <span className="font-medium text-white">{msg.user?.fullName}</span>
                <span className="text-gray-300">
                  {moment(msg.createDate).format("HH:mm:ss")}
                </span>
              </div>

              <div
                className={`px-3 py-2 rounded-2xl text-sm leading-relaxed w-fit ${
                  isMe ? "bg-primary/80 text-white ml-auto" : "bg-gray-200 text-gray-800"
                }`}
              >
                {msg.messageText}
              </div>
            </div>

            {isMe && !isMini && (
              <img
                src={avatar}
                alt={msg.user?.fullName ?? "avatar"}
                className="w-8 h-8 rounded-full object-cover shrink-0"
              />
            )}
          </div>
        )
      })}

      {/* Anchor để scroll xuống cuối */}
      <div ref={bottomRef} />
    </div>
  )
}

export default MessageList