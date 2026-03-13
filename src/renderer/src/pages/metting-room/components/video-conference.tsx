import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Play, SquarePause, Tv } from "lucide-react"
import { useMeeting } from "../providers/metting-provider"
import OvenPlayer from 'ovenplayer';
import type { OvenPlayerConfig } from 'ovenplayer';
import { useId, useLayoutEffect, useRef } from "react";

function VideoConference() {
    const { meeting } = useMeeting()

    const player_id = useId()

    const playerRef = useRef<OvenPlayer.OvenPlayerInstance>(null)

    const config: OvenPlayerConfig = {
        sources: [
            {
                type: 'webrtc',
                file: `wss://stream.xtransform.vn/webrtc-stream/${"4f6d79ce92264fdead5e3d8e471e9eb9_1"}_webrtc`
            }
        ],
        autoStart: false,
        controls: true,
        mute: false,
    }

    useLayoutEffect(() => {
        playerRef.current = OvenPlayer.create(player_id, config)
        return () => {
            playerRef.current?.stop()
        }
    }, [])

    return (
        <div className={cn(
            "grid grid-cols-4",
            meeting.status === 1 ? "h-[calc(100vh-85px)]" : "h-[calc(100vh-125px)]"
        )}>
            <div className="col-span-3 bg-foreground flex items-center">
                <div id={player_id}/>
            </div>
            <div className="col-span-1">
                <div className="flex flex-col overflow-hidden">
                    <div className="px-4 pb-4 border-b border-gray-200">
                        <h3 className="font-semibold mb-1">
                            Cầu truyền hình
                        </h3>
                        <p className="text-sm text-gray-600">
                            Quản lý kết nối truyền hình từ xa
                        </p>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4">
                        <div className="bg-gray-50 rounded-lg p-4 mb-4">
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                                    <span className="text-sm font-medium">
                                        Trạng thái kết nối
                                    </span>
                                </div>
                                <span className="text-sm text-gray-600">
                                    Chưa kết nối
                                </span>
                            </div>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Điểm cầu:</span><span className="font-medium">0/5</span>
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-gray-600">Chất lượng:</span><span className="font-medium">--</span>
                                </div>
                            </div>
                        </div>

                        <h4 className="font-medium mb-3">Điểm cầu khả dụng</h4>

                        {
                            [1, 2, 3].map((_e, index) => (
                                <div key={index}
                                    className="bg-card border border-gray-200 rounded-lg p-3 hover:border-[#003d82] transition-colors cursor-pointer mb-2"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <Tv className="text-gray-600" size={18} />
                                            <div>
                                                <div className="" >Điểm cầu Hà Nội</div>
                                                <div className="text-xs text-gray-600">Sẵn sàng kết nối</div>
                                            </div>
                                        </div>

                                        <Button variant="link">
                                            Kết nối
                                        </Button>
                                    </div>
                                </div>
                            ))
                        }

                        <h4 className="font-medium my-3">Điều khiển</h4>

                        <Button
                            className="w-full"
                            onClick={() => playerRef.current?.play()}
                        >
                            <Play />
                            Bắt đầu phát
                        </Button>
                        <Button className="w-full my-3" variant="outline"
                            onClick={() => playerRef.current?.stop()}
                        >
                            <SquarePause />
                            Dừng phát
                        </Button>
                    </div>
                </div>
            </div>

        </div>
    )
}

export default VideoConference