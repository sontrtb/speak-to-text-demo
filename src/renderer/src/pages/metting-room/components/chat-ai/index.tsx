import { useEffect, useRef, useState } from "react";
import { Bot, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import iconAI from "@/assets/gif/chat_bot.gif"
import VoiceButton from "./voice-button";
import { markdown } from "markdown"
import useSendMessage, { EStatusSendMessage } from "@/hooks/use-send-message";

type Message = {
    id: number;
    role: "ai" | "user";
    text: string;
};

const INITIAL_MESSAGES: Message[] = [
    {
        id: 1,
        role: "ai",
        text: "Xin chào! Bạn muốn hỏi gì về phòng họp, lịch đặt phòng hoặc tính năng hệ thống?",
    },
];

function ChatAI() {
    const [isOpen, setIsOpen] = useState(false);

    const [message, setMessage] = useState("")
    const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);

    const typingAiMessageIdRef = useRef<number | null>(null)
    const { sendMessage, statusSendMessage } = useSendMessage({
        onTyping: (messText) => {
            const currentId = typingAiMessageIdRef.current
            if (currentId == null) {
                const newId = new Date().getTime()
                typingAiMessageIdRef.current = newId
                setMessages((prev) => [...prev, { id: newId, role: "ai", text: messText }])
                return
            }

            setMessages((prev) =>
                prev.map((m) => (m.id === currentId ? { ...m, text: messText } : m))
            )
        },
        onDoneTyping: (mess) => {
            const currentId = typingAiMessageIdRef.current
            if (currentId == null) {
                const newId = new Date().getTime()
                setMessages((prev) => [...prev, { id: newId, role: "ai", text: mess.message }])
                typingAiMessageIdRef.current = null
                return
            }

            setMessages((prev) =>
                prev.map((m) => (m.id === currentId ? { ...m, text: mess.message } : m))
            )
            typingAiMessageIdRef.current = null
        },
    })

    // --- Drag logic dùng useRef để tránh stale closure ---
    const containerRef = useRef<HTMLDivElement>(null);
    const positionRef = useRef({ x: 0, y: -130 });
    const dragRef = useRef<{
        active: boolean;
        startMouse: { x: number; y: number };
        startPos: { x: number; y: number };
    } | null>(null);
    const hasDraggedRef = useRef(false);
    const [, forceUpdate] = useState(0);
    const bottomRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        function onMouseMove(e: MouseEvent) {
            if (!dragRef.current?.active) return;
            const dx = e.clientX - dragRef.current.startMouse.x;
            const dy = e.clientY - dragRef.current.startMouse.y;
            // Chỉ tính là kéo khi di chuyển hơn 4px
            if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
                hasDraggedRef.current = true;
            }
            positionRef.current = {
                x: dragRef.current.startPos.x + dx,
                y: dragRef.current.startPos.y + dy,
            };
            forceUpdate((n) => n + 1);
        }

        function onMouseUp() {
            if (dragRef.current?.active) {
                dragRef.current = null;
            }
        }

        window.addEventListener("mousemove", onMouseMove);
        window.addEventListener("mouseup", onMouseUp);
        return () => {
            window.removeEventListener("mousemove", onMouseMove);
            window.removeEventListener("mouseup", onMouseUp);
        };
    }, []);

    function handleButtonMouseDown(e: React.MouseEvent) {
        hasDraggedRef.current = false;
        dragRef.current = {
            active: true,
            startMouse: { x: e.clientX, y: e.clientY },
            startPos: { ...positionRef.current },
        };
    }

    function handleButtonClick() {
        // Nếu vừa kéo thì không toggle chat
        if (hasDraggedRef.current) return;
        setIsOpen((prev) => !prev);
    }

    // --- Tự động cuộn xuống khi có tin nhắn mới hoặc mở chat ---
    useEffect(() => {
        if (isOpen) {
            bottomRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages, isOpen]);

    // --- Click ngoài để đóng ---
    useEffect(() => {
        if (!isOpen) return;
        function handleClickOutside(e: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isOpen]);

    const { x, y } = positionRef.current;

    const onSend = () => {
        const textToSend = (inputRef.current?.value ?? message).trim()
        if (!textToSend) return

        typingAiMessageIdRef.current = null

        const newMessage: Message = {
            id: new Date().getTime(),
            role: "user",
            text: textToSend
        }
        setMessages(pre => [...pre, newMessage])
        sendMessage({ message: textToSend })
        setMessage("")
        if (inputRef.current) inputRef.current.value = ""
    }

    return (
        <div
            ref={containerRef}
            className="fixed bottom-6 right-6 z-9999 flex flex-col items-end gap-3"
            style={{ transform: `translate3d(${x}px, ${y}px, 0)` }}
        >
            {/* Cửa sổ chat */}
            {isOpen && (
                <div className="w-120 rounded-2xl border border-border bg-white text-card-foreground shadow-2xl flex flex-col overflow-hidden">
                    {/* Header */}
                    <div
                        className="flex items-center justify-between gap-2 bg-primary px-4 py-3 select-none"
                    >
                        <div className="flex items-center gap-2 min-w-0">
                            <div className="flex items-center justify-center size-8 rounded-full bg-white/15 shrink-0">
                                <Bot className="size-4 text-primary-foreground" />
                            </div>
                            <div className="flex flex-col min-w-0">
                                <span className="text-[11px] font-medium text-primary-foreground/70 uppercase tracking-wide leading-none mb-0.5">
                                    AI trợ lý
                                </span>
                                <div className="flex items-center gap-1.5">
                                    <span className="size-2 rounded-full bg-green-400 shadow-[0_0_0_3px_rgba(74,222,128,0.3)] shrink-0" />
                                    <span className="text-sm font-semibold text-primary-foreground truncate">
                                        Chat hỏi đáp thông minh
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="size-7 rounded-full text-primary-foreground hover:bg-white/20 hover:text-primary-foreground"
                                onClick={() => setIsOpen(false)}
                            >
                                <X className="size-4" />
                            </Button>
                        </div>
                    </div>

                    {/* Messages */}
                    <ScrollArea className="h-120 px-3 py-3">
                        <div className="flex flex-col gap-3">
                            {messages.map((msg) =>
                                msg.role === "ai" ? (
                                    <div key={msg.id} className="flex items-start gap-2 max-w-[88%]">
                                        <div className="flex items-center justify-center size-8 rounded-full bg-primary/10 shrink-0 mt-0.5">
                                            <Bot className="size-6 text-primary" />
                                        </div>
                                        <div
                                            className="rounded-2xl rounded-tl-sm bg-card/30 px-3 py-2 text-sm leading-relaxed"
                                            dangerouslySetInnerHTML={{
                                                __html: markdown.toHTML(msg.text)
                                            }}
                                        />
                                    </div>
                                ) : (
                                    <div key={msg.id} className="flex justify-end">
                                        <div className="max-w-[88%] rounded-2xl rounded-tr-sm bg-primary px-3 py-2 text-sm text-primary-foreground leading-relaxed">
                                            {msg.text}
                                        </div>
                                    </div>
                                )
                            )}
                            <div ref={bottomRef} />
                        </div>
                    </ScrollArea>

                    <Separator />

                    {/* Footer */}
                    <div
                        className="flex items-center gap-2 p-3"
                    >
                        <Input
                            ref={inputRef}
                            className="h-11 rounded-full bg-card/30 border-0 focus-visible:ring-1 text-black placeholder:text-gray-500"
                            placeholder="Nhập câu hỏi của bạn..."
                            value={message}
                            onChange={e => setMessage(e.target.value)}
                        />
                        <VoiceButton
                            isOpen={isOpen}
                            onChangeText={(text) => {
                                const newText = message + " " + text
                                setMessage(newText)
                            }}
                        />
                        <Button
                            // isLoading={askAiMutation.isPending}
                            type="button"
                            size="icon"
                            className="size-11 rounded-full shrink-0"
                            disabled={
                                statusSendMessage != null &&
                                statusSendMessage !== EStatusSendMessage.complete
                            }
                            onClick={onSend}
                        >
                            {statusSendMessage === EStatusSendMessage.loading ? (
                                <span className="size-5 inline-block border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
                            ) : (
                                <Send className="size-5" />
                            )}
                        </Button>
                    </div>
                </div>
            )}

            {/* Nút trôi nổi — kéo để di chuyển, nhấn để mở/đóng chat */}

            <button
                onMouseDown={handleButtonMouseDown}
                onClick={handleButtonClick}
                className=""
            >
                <img
                    src={iconAI}
                    className="h-32 w-32 pointer-events-none"
                />
            </button>

        </div>
    );
}

export default ChatAI;
