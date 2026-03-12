import type React from "react";
import type { ILayoutUser, IRoomItem } from "@/apis/room";
import { n } from "./room-canvas ";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import useUserSelectRoomLayout from "@/stores/use-user-select-room-layout";
import { Mic, MicOff, Video, VideoOff } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { controlParticipantState, ESyncParticipantStateAction } from "@/apis/meeting";
import { useMeeting } from "@/pages/metting-room/providers/metting-provider";
import { useUserMeeting } from "@/pages/metting-room/providers/user-metting-provider";
import getInitials from "@/lib/get-initials";

interface ChairViewProps {
    item: IRoomItem;
    scale: number;
    layoutUser: ILayoutUser[];
}

interface IButtonTool {
    isOn: boolean;
    icon: React.ElementType;
    iconOff: React.ElementType;
    onClick?: () => void;
    isHidden?: boolean;
}

function ButtonTool({ isOn, icon: Icon, iconOff: IconOff, onClick, isHidden }: IButtonTool) {
    return (
        <div
            onClick={(e) => {
                e.stopPropagation();
                onClick?.();
            }}
            className={[
                "w-8 h-8 rounded-full flex items-center justify-center transition-colors text-white cursor-pointer",
                !isOn ? "bg-red-600 hover:bg-red-400" : "bg-gray-800 hover:bg-gray-700",
                isHidden ? "hidden" : ""
            ].join(" ")}
        >
            {isOn ? <Icon size={15} /> : <IconOff size={15} />}
        </div>
    );
}

function ChairViewUi(props: ChairViewProps) {
    const { item, scale, layoutUser } = props;

    const { userSelectRoomLayout, setUserSelectRoomLayout, clearUserSelectRoomLayout } = useUserSelectRoomLayout()

    const { meeting } = useMeeting()
    const { members } = useUserMeeting()

    const controlParticipantStateMutation = useMutation({
        mutationFn: controlParticipantState
    })

    const size = n(item.width) * scale;
    const left = n(item.x) * scale;
    const top = n(item.y) * scale;

    const userActive = layoutUser.find(user => user.roomItemId === item.id)

    const isShowDetail = userSelectRoomLayout?.userName === userActive?.userName

    const memberMediaStatus = userActive ? members.find(m => m.userName === userActive.userName) : undefined

    const handleToggleMedia = (action: ESyncParticipantStateAction) => {
        if (!userActive) return

        const isMicAction = action === ESyncParticipantStateAction.audio
        const currentMicOn = !!memberMediaStatus?.micOn
        const currentCameraOn = !!memberMediaStatus?.cameraOn

        controlParticipantStateMutation.mutate({
            meetingId: meeting.id,
            username: userActive.userName,
            action,
            value: isMicAction ? !currentMicOn : !currentCameraOn
        })
    }

    if (userActive) {
        return (
            <Tooltip open={isShowDetail} onOpenChange={(open) => {
                if (!open) {
                    clearUserSelectRoomLayout()
                }
            }}>
                <TooltipTrigger asChild onClick={() => setUserSelectRoomLayout(userActive)}>
                    <div
                        style={{
                            position: "absolute",
                            left,
                            top,
                            width: size,
                            height: size,
                            borderRadius: "50%",
                            background: "#a06b37",
                            border: "1.5px solid #7a6e66",
                            boxShadow: "0 3px 8px rgba(0,0,0,0.2)",
                            boxSizing: "border-box",
                        }}
                        className="flex items-center justify-center"
                    >
                        <div
                            style={{
                                position: "absolute",
                                top: "15%",
                                left: "15%",
                                width: "45%",
                                height: "45%",
                                borderRadius: "50%",
                                background: "rgba(255,255,255,0.18)",
                                pointerEvents: "none",
                            }}
                        />

                        <p className="text-sm font-semibold text-white">{getInitials(userActive.fullName ?? userActive.userName)}</p>
                    </div>
                </TooltipTrigger>
                <TooltipContent className="p-3">
                    <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold">
                            {userActive.fullName ?? userActive.userName}
                        </p>

                        {
                            meeting.status === 1 &&
                            <div className="flex items-center gap-1.5">
                                <ButtonTool
                                    isOn={!memberMediaStatus?.micOn}
                                    icon={MicOff}
                                    iconOff={Mic}
                                    onClick={() => handleToggleMedia(ESyncParticipantStateAction.audio)}
                                />
                                <ButtonTool
                                    isOn={!memberMediaStatus?.cameraOn}
                                    icon={VideoOff}
                                    iconOff={Video}
                                    onClick={() => handleToggleMedia(ESyncParticipantStateAction.video)}
                                />
                            </div>
                        }

                    </div>
                </TooltipContent>
            </Tooltip>
        )
    }

    return (
        <div
            style={{
                position: "absolute",
                left,
                top,
                width: size,
                height: size,
                borderRadius: "50%",
                background: "radial-gradient(circle at 35% 35%, #e8e0d8, #b0a89e)",
                border: "1.5px solid #7a6e66",
                boxShadow: "0 3px 8px rgba(0,0,0,0.2)",
                pointerEvents: "none",
                boxSizing: "border-box",
            }}
        >
            <div
                style={{
                    position: "absolute",
                    top: "15%",
                    left: "15%",
                    width: "45%",
                    height: "45%",
                    borderRadius: "50%",
                    background: "rgba(255,255,255,0.18)",
                    pointerEvents: "none",
                }}
            />
        </div>
    );
}

export default ChairViewUi