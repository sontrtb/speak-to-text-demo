
import { useUserStore } from "@/stores/useUserStore";
import { useEffect, useRef, useState } from "react";

export enum EStatusSendMessage {
    id = "id",
    loading = 'loading',
    start = "start",
    chunk = "chunk",
    complete = "complete"
}

export interface IMessage {
    message: string
}

interface IUseSendMessageProps {
    onDoneTyping?: (mess: IMessage) => void;
    onTyping?: (messText: string) => void;
}

export interface IMessageDataProps {
    message: string,
}

const useSendMessage = (props: IUseSendMessageProps) => {
    const { onDoneTyping, onTyping } = props

    const [statusSendMessage, setStatusSendMessage] = useState<EStatusSendMessage | undefined>(undefined)

    const readerRef = useRef<ReadableStreamDefaultReader<Uint8Array>>(undefined)
    const abortControllerRef = useRef<AbortController | null>(null)

    const user = useUserStore.getState().user;
    const initToken = user?.accessToken;

    useEffect(() => {
        return () => {
            abortControllerRef.current?.abort()
            try {
                readerRef.current?.cancel?.()
            } catch {
                // ignore
            }
        }
    }, [])

    const handleMessageChunk = (reader: ReadableStreamDefaultReader<Uint8Array>) => {
        readerRef.current = reader
        const decoder = new TextDecoder("utf-8")
        let textMessTmp = ""
        let buffer = ""
        let didCallDone = false

        const readLoop = async () => {
            let completedEarly = false
            while (!completedEarly) {
                const { done, value } = await reader.read()
                if (done) break

                const chunkText = decoder.decode(value, { stream: true })
                buffer += chunkText

                while (true) {
                    const sepUnix = buffer.indexOf("\n\n")
                    const sepWin = buffer.indexOf("\r\n\r\n")
                    const sepIndex =
                        sepUnix === -1 && sepWin === -1 ? -1 : Math.min(sepUnix === -1 ? Infinity : sepUnix, sepWin === -1 ? Infinity : sepWin)
                    if (sepIndex === -1 || sepIndex === Infinity) break

                    const sepLen = sepIndex === sepWin ? 4 : 2
                    const rawEvent = buffer.slice(0, sepIndex)
                    buffer = buffer.slice(sepIndex + sepLen)

                    const lines = rawEvent.split(/\r?\n/)
                    let eventName: string | undefined
                    const dataLines: string[] = []

                    for (const rawLine of lines) {
                        const line = rawLine.trim()
                        if (!line) continue
                        if (line.startsWith("event:")) {
                            eventName = line.slice("event:".length).trim()
                            continue
                        }
                        if (line.startsWith("data:")) {
                            const payload = line.slice("data:".length).trim()
                            if (payload) dataLines.push(payload)
                            continue
                        }
                    }

                    const dataStr = dataLines.join("\n")
                    if (!dataStr) continue

                    let parsed: any
                    try {
                        parsed = JSON.parse(dataStr)
                    } catch {
                        continue
                    }

                    if (eventName === "thinking") {
                        // Show a temporary placeholder while the model is thinking.
                        // The first `token` event will replace this text with real content.
                        if (textMessTmp.length === 0) {
                            onTyping?.("Đang suy nghĩ...")
                            // Keep UI in "busy" mode while thinking.
                            setStatusSendMessage(EStatusSendMessage.loading)
                        }
                        continue
                    }

                    if (eventName === "token") {
                        const nextText =
                            (typeof parsed?.text === "string" ? parsed.text : undefined) ??
                            (typeof parsed?.token === "string" ? parsed.token : undefined) ??
                            (typeof parsed?.delta === "string" ? parsed.delta : undefined) ??
                            (typeof parsed?.data?.text === "string" ? parsed.data.text : undefined) ??
                            (typeof parsed?.data?.token === "string" ? parsed.data.token : undefined) ??
                            (typeof parsed?.data?.delta === "string" ? parsed.data.delta : undefined) ??
                            (typeof parsed === "string" ? parsed : undefined) ??
                            ""
                        if (!nextText) continue

                        const isFirstChunk = textMessTmp.length === 0
                        textMessTmp += nextText

                        setStatusSendMessage(isFirstChunk ? EStatusSendMessage.start : EStatusSendMessage.chunk)
                        onTyping?.(textMessTmp)
                        continue
                    }

                    if (eventName === "complete") {
                        const finalAnswer =
                            (typeof parsed?.answer === "string" ? parsed.answer : undefined) ??
                            (typeof parsed?.text === "string" ? parsed.text : undefined) ??
                            (typeof parsed?.message === "string" ? parsed.message : undefined) ??
                            (typeof parsed?.data?.answer === "string" ? parsed.data.answer : undefined) ??
                            (typeof parsed?.data?.text === "string" ? parsed.data.text : undefined) ??
                            (typeof parsed?.data?.message === "string" ? parsed.data.message : undefined) ??
                            (typeof parsed === "string" ? parsed : undefined) ??
                            ""

                        if (finalAnswer !== "") {
                            textMessTmp = finalAnswer
                            setStatusSendMessage(EStatusSendMessage.complete)
                            if (!didCallDone) {
                                didCallDone = true
                                onDoneTyping?.({ message: finalAnswer })
                            }
                        }
                        completedEarly = true
                        break
                    }

                    // status event can include step/detail; ignore
                    if (eventName === "status") {
                        // status thường đến trước khi có thinking/token; dùng để bật "đang suy nghĩ"
                        setStatusSendMessage(EStatusSendMessage.loading)
                        continue
                    }

                    // 2) Fallback to older format: JSON includes {type,data} or {success,data:{type,data}}
                    if (!eventName) {
                        let sseData: any = parsed
                        if (parsed?.success && parsed?.data) sseData = parsed.data

                        const sseType = sseData?.type as EStatusSendMessage | undefined
                        const sseValue = sseData?.data
                        if (!sseType) continue

                        let normalizedValue = ""
                        if (typeof sseValue === "string") {
                            normalizedValue = sseValue.replace(/\\n/g, "\n").replace(/\\r/g, "\r").replace(/\\t/g, "\t")
                        } else if (sseValue != null) {
                            normalizedValue = String(sseValue)
                        }

                        setStatusSendMessage(sseType)
                        switch (sseType) {
                            case EStatusSendMessage.id:
                                break
                            case EStatusSendMessage.start:
                                textMessTmp = normalizedValue
                                onTyping?.(textMessTmp)
                                break
                            case EStatusSendMessage.chunk:
                                textMessTmp += normalizedValue
                                onTyping?.(textMessTmp)
                                break
                            case EStatusSendMessage.complete:
                                if (!didCallDone) {
                                    didCallDone = true
                                    onDoneTyping?.({ message: textMessTmp })
                                }
                                completedEarly = true
                                break
                        }
                    }
                }
            }

            if (!didCallDone && textMessTmp) {
                onDoneTyping?.({ message: textMessTmp })
            }
            setStatusSendMessage(EStatusSendMessage.complete)
        }

        void readLoop()
    }

    const sendMessage = async (message: IMessageDataProps) => {
        setStatusSendMessage(EStatusSendMessage.loading)

        // cancel previous stream (if any)
        abortControllerRef.current?.abort()
        readerRef.current?.cancel?.()

        const controller = new AbortController()
        abortControllerRef.current = controller

        const url = `${import.meta.env.VITE_API_URL}/Ai/Ask`

        const headers: { [key: string]: string } = {
            // responseType: "stream",
            Authorization: `Bearer ${initToken}`,
            "Content-Type": "application/json",
            "accept": "*/*"
        };


        try {
            const response = await fetch(url, {
                method: "POST",
                headers: headers,
                body: JSON.stringify({ ...message, enableThinking: true }),
                signal: controller.signal,
            })

            if (!response.ok) {
                throw new Error(`Request failed: ${response.status} ${response.statusText}`)
            }

            if (!response.body) {
                throw new Error("Missing response body (stream not supported)")
            }

            const reader = response.body.getReader()
            handleMessageChunk(reader)
        } catch (error) {
            console.error("Error sending POST request:", error)
            setStatusSendMessage(EStatusSendMessage.complete)
        }
    };

    return {
        sendMessage,
        statusSendMessage
    }
};

export default useSendMessage