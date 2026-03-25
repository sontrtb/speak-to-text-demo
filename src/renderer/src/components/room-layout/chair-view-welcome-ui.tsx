import type { ILayoutUser, IRoomItem } from "@/apis/room";
import { n } from "./room-canvas";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import useUserSelectRoomLayout from "@/stores/use-user-select-room-layout";

import getInitials from "@/lib/get-initials";
import chairIcon from "@/assets/img/chair-icon.png";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

interface ChairViewProps {
    item: IRoomItem;
    scale: number;
    layoutUser: ILayoutUser[];
    rotationDeg?: number;
}


function ChairViewWelcomeUi(props: ChairViewProps) {
    const { item, scale, layoutUser, rotationDeg = 0 } = props;

    const { userSelectRoomLayout, setUserSelectRoomLayout, clearUserSelectRoomLayout } = useUserSelectRoomLayout()

    const size = n(item.width) * scale;
    const left = n(item.x) * scale;
    const top = n(item.y) * scale;

    const userActive = layoutUser.find(user => user.roomItemId === item.id)
    const isGray = !!userActive;

    const isShowDetail = userSelectRoomLayout?.userName === userActive?.userName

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
                            boxSizing: "border-box",
                        }}
                        className="flex items-center justify-center"
                    >
                        <img
                            src={chairIcon}
                            alt="chair"
                            style={{
                                position: "absolute",
                                inset: 0,
                                width: "100%",
                                height: "100%",
                                objectFit: "contain",
                                filter: isGray ? "grayscale(1)" : "none",
                                transform: `rotate(${rotationDeg}deg)`,
                                transformOrigin: "50% 50%",
                                pointerEvents: "none",
                                userSelect: "none",
                                display: "block",
                            }}
                            draggable={false}
                        />
                    </div>
                </TooltipTrigger>
                <TooltipContent className="p-3">
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex gap-4 items-center">
                            <Avatar size="lg">
                                <AvatarImage
                                    src={`${import.meta.env.VITE_API_URL}/File/Image/${userActive.avatarFileId}`}
                                    alt="@shadcn"
                                />
                                <AvatarFallback>{getInitials(userActive.fullName ?? userActive.userName)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="text-lg font-semibold">
                                    Đồng chí: {userActive.fullName ?? userActive.userName}
                                </p>
                                <p className="text-gray-400">
                                    {userActive.title?.name}
                                </p>
                            </div>
                        </div>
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
                pointerEvents: "none",
                boxSizing: "border-box",
            }}
        >
            <img
                src={chairIcon}
                alt="chair"
                style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    filter: isGray ? "grayscale(1)" : "none",
                    transform: `rotate(${rotationDeg}deg)`,
                    transformOrigin: "50% 50%",
                    pointerEvents: "none",
                    userSelect: "none",
                    display: "block",
                }}
                draggable={false}
            />
        </div>
    );
}

export default ChairViewWelcomeUi