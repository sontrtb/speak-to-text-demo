import { translate } from "@/apis/transcribe"
import float32ToWavFile from "@/lib/float-32-to-wav"
import { useMicVAD } from "@ricky0123/vad-react"
import { useMutation } from "@tanstack/react-query"
import { useRef, useState } from "react"

const VAD_CONFIG = {
    positiveSpeechThreshold: 0.32,
    negativeSpeechThreshold: 0.17,
    redemptionFrames: 1,
    frameSamples: 1536,
    preSpeechPadFrames: 1,
    minSpeechFrames: 3,
    submitUserSpeechOnPause: true,
} as const

const MAX_SPEECH_SEGMENT_MS = 8000

function useVadSpeakTranslate({defaultStart}: {defaultStart: boolean}) {
    const [text, setText] = useState("")
    const speechStartAtMsRef = useRef<number | null>(null)
    const forceCuttingRef = useRef(false)
    const controlsRef = useRef<{ pause: () => void; start: () => void } | null>(null)

    const transcribeMutation = useMutation({
        mutationFn: translate,
        onSuccess: (data) => {
            const texts = data.map(d => d.messageVi)
            setText(texts.join(" ").toLowerCase())
        }
    })

    const vad = useMicVAD({
        ...VAD_CONFIG,
        startOnLoad: defaultStart,
        onSpeechStart: () => {
            speechStartAtMsRef.current = Date.now()
        },
        onFrameProcessed: () => {
            const startedAt = speechStartAtMsRef.current
            if (!startedAt) return

            const elapsed = Date.now() - startedAt
            if (elapsed <= MAX_SPEECH_SEGMENT_MS) return
            if (forceCuttingRef.current) return

            forceCuttingRef.current = true
            speechStartAtMsRef.current = Date.now()
            controlsRef.current?.pause()
            setTimeout(() => {
                controlsRef.current?.start()
                forceCuttingRef.current = false
            }, 0)
        },
        onSpeechEnd: (audio: Float32Array) => {
            const file = float32ToWavFile(audio)
            transcribeMutation.mutate(file)
            speechStartAtMsRef.current = null
        },
    })
    controlsRef.current = { pause: vad.pause, start: vad.start }

    return {
        text: text,
        start: vad.start,
        pause: vad.pause,
        listening: vad.listening
    }
}

export default useVadSpeakTranslate;