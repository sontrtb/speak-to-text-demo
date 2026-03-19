import { parseVoiceCommand, type IVoiceCommand } from "@/apis/voice-command";
import useVadSpeakToText from "@/hooks/use-vad-speak-to-text";
import { useMutation } from "@tanstack/react-query";
import { Mic } from "lucide-react";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useMeeting } from "../../providers/metting-provider";

interface IotMicroProps {
    onCommand: (commands: IVoiceCommand[]) => void
}

function IotMicro({ onCommand }: IotMicroProps) {
    const {text} = useVadSpeakToText({defaultStart: true})

    const { meeting } = useMeeting()

    // Always call the latest onCommand even if useMutation caches a stale closure
    const onCommandRef = useRef(onCommand)
    useEffect(() => { onCommandRef.current = onCommand }, [onCommand])

    const parseVoiceCommandMutation = useMutation({
        mutationFn: parseVoiceCommand,
        onSuccess: (res) => {
            const commands = (res.data ?? [])
                .filter((item) => item.command != null)
                .map((item) => item.command!)

            console.log('[IOT] commands from API:', commands)

            if (commands.length > 0) {
                onCommandRef.current(commands)
            }
        }
    })

    useEffect(() => {
        parseVoiceCommandMutation.mutate({
            meetingId: meeting.id,
            transcript: text
        })
    }, [text])

    const microUI = (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center pointer-events-none">
            <div className="relative flex items-center justify-center">
                <span className="absolute inline-flex h-52 w-52 rounded-full bg-red-400/40 animate-ping" style={{ animationDuration: "1.7s" }} />
                <span className="absolute inline-flex h-52 w-52 rounded-full bg-red-500/30 animate-ping" style={{ animationDuration: "1.7s", animationDelay: "0.55s" }} />
                <span className="absolute inline-flex h-52 w-52 rounded-full bg-red-400/20 animate-ping" style={{ animationDuration: "1.7s", animationDelay: "1.1s" }} />
                <div className="relative flex h-44 w-44 items-center justify-center rounded-full bg-card shadow-xl border-2 border-red-200 ring-6 ring-red-100/60">
                    <Mic size={96} className="text-red-500 drop-shadow-sm" />
                </div>
            </div>
        </div>
    )

    if (typeof document === "undefined") return null

    return createPortal(microUI, document.body)
}

export default IotMicro