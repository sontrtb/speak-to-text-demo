import type { IRoomItem } from "@/apis/room";
import { useDroppable } from "@dnd-kit/react";
import { n } from "./room-canvas ";
import { useFormContext, useWatch } from "react-hook-form";
import { useMemo } from "react";
import type { ICreateRoomForm } from "../../pages/create-meet/validaton";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"

interface ChairFormUiProps {
    item: IRoomItem;
    scale: number;
}

function ChairFormUi({ item, scale }: ChairFormUiProps) {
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
                            borderRadius: "50%",
                            background: "#a06b37",
                            border: "1.5px solid #7a6e66",
                            boxShadow: "0 3px 8px rgba(0,0,0,0.2)",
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
                borderRadius: "50%",
                background: isDropTarget ? "#fcc168" : "radial-gradient(circle at 35% 35%, #e8e0d8, #b0a89e)",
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

export default ChairFormUi