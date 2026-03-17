import type { IRoomItem } from "@/apis/room";
import { n } from "./room-canvas";
import { useChairSelectContext } from "@/providers/device-identification-provider";
import { useMemo } from "react";
import { warningToast } from "@/lib/toast";

interface ChairFormUiProps {
    item: IRoomItem;
    scale: number;
}

function ChairDeviceIdentificationUi({ item, scale }: ChairFormUiProps) {
    const size = n(item.width) * scale;
    const left = n(item.x) * scale;
    const top = n(item.y) * scale;

    const {chair, setChair} = useChairSelectContext()

    const renderColor = useMemo(() => {
        if(chair?.id === item.id) {
            return "#fcc168"
        }
        if(chair?.deviceId) {
            return "#595959"
        }
        return "radial-gradient(circle at 35% 35%, #e8e0d8, #b0a89e)"
    }, [])

    return (
        <div
            onClick={() => {
                if(item.deviceId) {
                    warningToast("Vị trí đã được định danh")
                    return;
                };
                setChair?.(item)
            }}
            style={{
                position: "absolute",
                left,
                top,
                width: size,
                height: size,
                borderRadius: "50%",
                background: renderColor,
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
    );
}

export default ChairDeviceIdentificationUi