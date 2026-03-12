import { parseVoiceCommand } from "@/apis/voice-command";
import useVadSpeakToText from "@/hooks/use-vad-speak-to-text";
import { useMutation } from "@tanstack/react-query";
import { Mic } from "lucide-react";
import { useEffect } from "react";
import { useMeeting } from "../../providers/metting-provider";

function IotMicro() {
    const {text} = useVadSpeakToText({defaultStart: true})

    const { meeting } = useMeeting()

    const parseVoiceCommandMutation = useMutation({
        mutationFn: parseVoiceCommand,
        onSuccess: (res) => {
            console.log("res", res.data)
        }
    })

    useEffect(() => {
        parseVoiceCommandMutation.mutate({
            meetingId: meeting.id,
            transcript: text
        })
    }, [text])

    return (
        <div className="fixed z-60 bottom-10 right-10 flex flex-col items-center gap-1">
            <div className="relative flex items-center justify-center">
                <span className="absolute inline-flex h-20 w-20 rounded-full bg-red-400/40 animate-ping" style={{ animationDuration: "1.5s" }} />
                <span className="absolute inline-flex h-20 w-20 rounded-full bg-red-500/30 animate-ping" style={{ animationDuration: "1.5s", animationDelay: "0.5s" }} />
                <span className="absolute inline-flex h-20 w-20 rounded-full bg-red-400/20 animate-ping" style={{ animationDuration: "1.5s", animationDelay: "1s" }} />
                <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-xl border-2 border-red-200 ring-4 ring-red-100/50">
                    <Mic size={44} className="text-red-500 drop-shadow-sm" />
                </div>
            </div>
        </div>
    )
}

export default IotMicro