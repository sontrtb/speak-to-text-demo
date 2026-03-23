import type { IRoomItem } from "@/apis/room";
import { n } from "./room-canvas";
import { useChairSelectContext } from "@/providers/device-identification-provider";
import { warningToast } from "@/lib/toast";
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

function ChairDeviceIdentificationUi({ item, scale, rotationDeg = 0 }: ChairFormUiProps) {
    const size = n(item.width) * scale;
    const left = n(item.x) * scale;
    const top = n(item.y) * scale;

    const { chair, setChair } = useChairSelectContext()

    const renderColor = () => {
        if (chair?.id === item.id) {
            return "#fcc168"
        }
        if (item?.deviceId) {
            return "#595959"
        }
        return "radial-gradient(circle at 35% 35%, #e8e0d8, #b0a89e)"
    }

    if (!item.deviceId) {
        return (
            <div
                onClick={() => {
                    setChair?.(item)
                }}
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
                        transform: `rotate(${rotationDeg}deg)`,
                        transformOrigin: "50% 50%",
                        pointerEvents: "none",
                        userSelect: "none",
                        display: "block",
                        filter: item?.deviceId ? "grayscale(1)" : "none",
                        opacity: chair?.id === item.id ? 0.85 : 1,
                    }}
                    draggable={false}
                />
                {/* hit-area highlight */}
                <div
                    style={{
                        position: "absolute",
                        inset: 2,
                        borderRadius: 8,
                        outline: chair?.id === item.id ? `2px solid ${renderColor()}` : "none",
                        pointerEvents: "none",
                    }}
                />
            </div>
        )
    }

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <div
                    onClick={() => {
                        if (item.deviceId) {
                            warningToast("Vị trí đã được định danh. Xác định ghi đè.")
                        }
                        setChair?.(item)
                    }}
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
                            transform: `rotate(${rotationDeg}deg)`,
                            transformOrigin: "50% 50%",
                            pointerEvents: "none",
                            userSelect: "none",
                            display: "block",
                            filter: item?.deviceId ? "grayscale(1)" : "none",
                            opacity: chair?.id === item.id ? 0.85 : 1,
                        }}
                        draggable={false}
                    />
                    <div
                        style={{
                            position: "absolute",
                            inset: 2,
                            borderRadius: 8,
                            outline: chair?.id === item.id ? `2px solid ${renderColor()}` : "none",
                            pointerEvents: "none",
                        }}
                    />
                </div>
            </TooltipTrigger>
            <TooltipContent className="p-2">
                <div className="flex items-center gap-2">
                    <span className="font-medium">Thiết bị:</span>
                    <span>{item.deviceId ? item.deviceId : "Chưa định danh"}</span>
                </div>
            </TooltipContent>
        </Tooltip>
    );
}

export default ChairDeviceIdentificationUi