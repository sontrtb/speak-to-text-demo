import { Button } from "@/components/ui/button"
import useVadSpeakToText from "@/hooks/use-vad-speak-to-text"
import { Mic } from "lucide-react"
import { useEffect } from "react"

interface IVoiceButton {
    isOpen: boolean;
    onChangeText: (text: string) => void
}

function VoiceButton(props: IVoiceButton) {
    const { isOpen, onChangeText } = props

    const { listening, start, pause, text } = useVadSpeakToText({ defaultStart: false })

    useEffect(() => {
        if (!isOpen) {
            pause()
        }
    }, [isOpen])

    const toogleMic = () => {
        if (listening) {
            pause()
        } else {
            start()
        }
    }

    useEffect(() => {
        onChangeText(text)
    }, [text])

    return (
        <Button
            type="button"
            size="icon"
            className={`relative size-11 rounded-full shrink-0 transition-all duration-200 ${listening ? "bg-red-500 text-white" : ""}`}
            onClick={toogleMic}
        >
            {listening && (
                <>
                    <span className="absolute inline-flex h-12 w-12 rounded-full bg-red-400 opacity-75 animate-ping" />
                    <span className="absolute inline-flex h-8 w-8 rounded-full bg-red-500" />
                </>
            )}
            <span className="relative inline-flex items-center justify-center">
                <Mic className="size-5" />
            </span>
        </Button>
    )
}

export default VoiceButton