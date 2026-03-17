import type { IBroadcastTranscription } from "@/apis/meeting";
import { cn } from "@/lib/utils"
import { Excalidraw } from "@excalidraw/excalidraw"
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types"
import { Eraser, PenLine } from "lucide-react"
import { useMemo, useRef, useState } from "react"
import { useMeeting } from "../providers/metting-provider"
import { useUserStore } from "@/stores/useUserStore"
import throttle from "lodash.throttle"

type Tool = "freedraw" | "eraser"

export default function Whiteboard() {
    const excalidrawAPI = useRef<ExcalidrawImperativeAPI | null>(null)

    const { meeting } = useMeeting()

    const { user } = useUserStore()

    const [activeTool, setActiveTool] = useState<Tool>("freedraw")
    const [isAppMenuVisible, setIsAppMenuVisible] = useState(false)


    const throttledBroadcastTranscription = useMemo(() => {
        return throttle(
            (_payload: IBroadcastTranscription) => {
                // broadcastTranscriptionMutation.mutate(payload);
            },
            1000,
            { leading: true, trailing: false }
        );
    }, []);


    // // handle draw realtime
    // const { subscribe } = useNotificationStore()
    // const isDraw = useRef(false)

    // useEffect(() => {
    //     const unsubscribeWhiteboard = subscribe(EActionNoti.BroadcastTranscription, (data) => {
    //         if (data.username !== user?.accountInfo.userName && !isDraw.current) {
    //             excalidrawAPI.current?.updateScene({
    //                 elements: JSON.parse(data.text ?? "")
    //             })
    //         }
    //     })

    //     return () => {
    //         unsubscribeWhiteboard()
    //     }
    // }, [subscribe])

    return (
        <div className={cn(
            "relative ",
            meeting.status === 1 ? "h-[calc(100vh-57px)]" : "h-[calc(100vh-100px)]",
            isAppMenuVisible && "show-left-app-menu"
        )}
        >
            <div className="absolute top-1 left-4 z-10">
                <button
                    className={cn(
                        "p-1.5 rounded transition",
                        activeTool === "freedraw"
                            ? "bg-primary text-white shadow"
                            : "bg-gray-100 hover:bg-gray-200"
                    )}
                    onClick={() => {
                        setIsAppMenuVisible((prevVisible) => {
                            // prevVisible === false:
                            //   - nếu đang không ở chế độ freedraw -> bật freedraw, vẫn ẩn menu
                            //   - nếu đã ở freedraw -> lần nhấn thứ 2 sẽ mở menu
                            if (!prevVisible) {
                                if (activeTool !== "freedraw") {
                                    setActiveTool("freedraw")
                                    excalidrawAPI.current?.setActiveTool({
                                        type: "freedraw",
                                    })
                                    return false
                                }
                                return true
                            }

                            // prevVisible === true: lần nhấn thứ 3 -> ẩn menu
                            return false
                        })
                    }}
                >
                    <PenLine size={18} />
                </button>

                <button
                    className={cn(
                        "p-1.5 rounded transition ml-2",
                        activeTool === "eraser"
                            ? "bg-primary text-white shadow"
                            : "bg-gray-100 hover:bg-gray-200"
                    )}
                    onClick={() => {
                        setActiveTool("eraser")
                        excalidrawAPI.current?.setActiveTool({
                            type: "eraser",
                        })
                    }}
                >
                    <Eraser size={18} />
                </button>
            </div>

            <Excalidraw
                excalidrawAPI={(api) => (excalidrawAPI.current = api)}
                onChange={e => {
                    throttledBroadcastTranscription({
                        meetingId: meeting.id,
                        username: user!.accountInfo.userName ?? "",
                        text: JSON.stringify(e),
                        isFinal: true,
                    });
                }}
                // Disable zoom bằng scroll
                onScrollChange={() => {
                    excalidrawAPI.current?.updateScene({
                        appState: { zoom: { value: 1 as any }, scrollX: 0, scrollY: 0 }
                    });
                }}
                onPointerUp={() => {
                    // isDraw.current = false

                    const elements = excalidrawAPI.current?.getSceneElements();
                    if (elements) {
                        // broadcastTranscriptionMutation.mutate({
                        //     meetingId: meeting.id,
                        //     username: user!.accountInfo.userName ?? "",
                        //     text: JSON.stringify(elements),
                        //     isFinal: true,
                        // });
                    }
                }}
                onPointerDown={() => {
                    // isDraw.current = true
                }}
                UIOptions={{
                    canvasActions: {
                        loadScene: false,
                        saveToActiveFile: false,
                        export: false,
                        clearCanvas: false,
                        saveAsImage: false,
                        toggleTheme: false,
                        changeViewBackgroundColor: false,
                    },
                    tools: {
                        image: false,
                    },
                    welcomeScreen: false,
                }}
                initialData={{
                    appState: {
                        zoom: { value: 1 as any },
                        scrollX: 0,
                        scrollY: 0,
                        activeTool: {
                            type: "freedraw",
                            customType: null,
                            locked: true,
                            lastActiveTool: null,
                        },
                    },
                }}
            />
        </div>
    )
}