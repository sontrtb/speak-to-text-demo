import type { IRoomItem } from "@/apis/room";
import { useDroppable } from "@dnd-kit/react";
import { n } from "./room-canvas";
import { useFormContext, useWatch } from "react-hook-form";
import { useMemo } from "react";
import type { ICreateRoomForm } from "../../pages/create-meet/validaton";
import chairIcon from "@/assets/img/chair-icon.png";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"

interface ChairFormUiProps {
    item: IRoomItem;
    scale: number;
    rotationDeg?: number;
}

function ChairFormUi({ item, scale, rotationDeg = 0 }: ChairFormUiProps) {
    const size = n(item.width) * scale;
    const left = n(item.x) * scale;
    const top = n(item.y) * scale;

    const { control, getValues } = useFormContext<ICreateRoomForm>()

    const { ref, isDropTarget } = useDroppable({
        id: item.id,
    });

    const roomLayouts = useWatch({
        control: control,
        name: "roomLayouts",
    })

    const chairActive = useMemo(() => roomLayouts?.find(r => r.roomItemId === item.id), [roomLayouts])
    const userActive = useMemo(() => {
        return getValues("personal")?.find(p => p.id === chairActive?.userId)
    }, [chairActive])

    const isGray = !!chairActive || isDropTarget;

    if (chairActive) {
        return (
            <Tooltip>
                <TooltipTrigger asChild>
                    <div
                        style={{
                            position: "absolute",
                            left,
                            top,
                            width: size,
                            height: size,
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
                </TooltipTrigger>
                <TooltipContent className="pr-1.5">
                    <div className="flex items-center gap-2">
                        {userActive?.fullName}
                    </div>
                </TooltipContent>
            </Tooltip>
        )
    }

    return (
        <div
            ref={ref}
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
                    opacity: isDropTarget ? 0.7 : 1,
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

export default ChairFormUi