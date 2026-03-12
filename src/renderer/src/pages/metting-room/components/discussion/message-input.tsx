import { sendMessage } from "@/apis/message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useMutation } from "@tanstack/react-query";
import { Send } from "lucide-react";
import { useState } from "react";
import { useMeeting } from "../../providers/metting-provider";
import { useUserStore } from "@/stores/useUserStore";

const tags = [
    "Tôi muốn phát biểu",
    "Đồng ý",
    "Không đồng ý",
    "Cần làm rõ thêm",
    "Tôi có ý kiến",
    "Xin phép đặt câu hỏi",
    "Đề xuất biểu quyết",
    "Tạm dừng thảo luận",
    "Chuyển sang nội dung tiếp theo",
]

const tagsMini = [
    "Cần làm rõ thêm",
    "Tôi có ý kiến",
    "Xin phép đặt câu hỏi",
    "Sang nội dung tiếp theo",
]

function MessageInput({ isMini }: { isMini?: boolean }) {

    const tagsRender = isMini ? tagsMini : tags

    const { meeting } = useMeeting()

    const { user } = useUserStore()

    const [messageText, setMessageText] = useState("")

    const sendMessageMutation = useMutation({
        mutationFn: sendMessage,
        onSuccess: () => {
            setMessageText("")
        }
    })

    const onSendMessage = (mesage?: string) => {
        if (!mesage && messageText.length === 0) return;

        const data = {
            meetingId: meeting.id,
            messageText: mesage ?? messageText,
            receiverUserId: "",
            senderUserId: user!.accountInfo.userName ?? ""
        }
        sendMessageMutation.mutate(data)
    }

    return (
        <div className="w-full">
            <div className="flex flex-wrap gap-2 mb-3">
                {tagsRender.map((tag) => (
                    <button
                        key={tag}
                        type="button"
                        onClick={() => {
                            onSendMessage(tag)
                        }}
                        className="px-3 py-1.5 text-sm rounded-full border border-primary/30 bg-primary/5 hover:bg-primary/10 text-foreground transition-colors"
                    >
                        {tag}
                    </button>
                ))}
            </div>

            {
                !isMini &&
                <>
                    <Separator className="mb-4" />
                    <div className="flex gap-2 w-full">
                        <Input
                            className="w-full flex-1"
                            placeholder="Nhập tin nhắn..."
                            value={messageText}
                            onChange={e => setMessageText(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    onSendMessage()
                                }
                            }
                            }
                        />
                        <Button
                            variant="outline"
                            onClick={() => onSendMessage()}
                        >
                            <Send className="text-primary" />
                        </Button>
                    </div>
                </>
            }
        </div>
    )
}

export default MessageInput