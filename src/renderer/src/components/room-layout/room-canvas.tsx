import type { ILayoutUser, IRoomDetail, IRoomItem, TableType } from "@/apis/room";
import { useRef, useEffect, useState, Fragment } from "react";
import ChairFormUi from "./chair-form-ui";
import ChairViewUi from "./chair-view-ui";
import ChairDeviceIdentificationUi from "./chair-device-identification-ui";
import { Button } from "../ui/button";
import Empty from "../ui/empty";

interface RoomLayoutProps {
    room: IRoomDetail | undefined;
    type: "create-room" | "view-user" | "device-identification";
    layoutUser?: ILayoutUser[];
}

export const n = (v: number | string): number => Number(v);

const ZOOM_MIN = 0.25;
const ZOOM_MAX = 3;
const ZOOM_STEP = 0.1;
/** Chuẩn chiều cao cho zoom: 100vh − offset (dùng innerHeight khi resize) */
const ZOOM_VIEWPORT_HEIGHT_OFFSET_PX = 280;

function resolveTableType(style: string, roomTableType: TableType): TableType {
    if (style === "round" || style === "rectangle" || style === "ellipse") {
        return style as TableType;
    }
    return roomTableType;
}

function drawTable(
    ctx: CanvasRenderingContext2D,
    item: IRoomItem,
    roomTableType: TableType
): void {
    const width = n(item.width);
    const height = n(item.height);
    const rotation = n(item.rotation);
    const tableType = resolveTableType(item.style, roomTableType);

    const cx = n(item.x) + width / 2;
    const cy = n(item.y) + height / 2;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((rotation * Math.PI) / 180);

    ctx.shadowColor = "rgba(0,0,0,0.22)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;

    // Màu bàn (tông nâu)
    ctx.fillStyle = "#8b5e3c";
    ctx.strokeStyle = "#5e3b23";
    ctx.lineWidth = 1;

    if (tableType === "round") {
        const r = Math.min(width, height) / 2;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
    } else if (tableType === "ellipse") {
        const rx = width / 2, ry = height / 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255,0.1)";
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(0, 0, rx * 0.65, ry * 0.65, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
    } else {
        const r = 10, hw = width / 2, hh = height / 2;
        ctx.beginPath();
        ctx.moveTo(-hw + r, -hh);
        ctx.lineTo(hw - r, -hh); ctx.quadraticCurveTo(hw, -hh, hw, -hh + r);
        ctx.lineTo(hw, hh - r); ctx.quadraticCurveTo(hw, hh, hw - r, hh);
        ctx.lineTo(-hw + r, hh); ctx.quadraticCurveTo(-hw, hh, -hw, hh - r);
        ctx.lineTo(-hw, -hh + r); ctx.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255,0.08)";
        ctx.lineWidth = 1;
        for (let lx = -hw + 20; lx < hw; lx += 28) {
            ctx.beginPath(); ctx.moveTo(lx, -hh + 8); ctx.lineTo(lx, hh - 8); ctx.stroke();
        }
        ctx.restore();
    }

    ctx.restore();
}

function getChairRotationDeg(chair: IRoomItem): number {
    return n(chair.rotation ?? 0);
}

function drawRoom(
    ctx: CanvasRenderingContext2D,
    room: IRoomDetail,
    scale: number
): void {
    const items = room.items ?? [];

    ctx.save();
    ctx.scale(scale, scale);

    // Chỉ vẽ bàn trên canvas, ghế sẽ được render bằng div
    items
        .filter(i => i.type === "table")
        .forEach(item => drawTable(ctx, item, room.tableType));

    ctx.restore();
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function RoomLayout(props: RoomLayoutProps) {
    const { room, type, layoutUser } = props

    const canvasRef = useRef<HTMLCanvasElement>(null);
    /** Vùng scroll (flex-1): đo rộng viewport; chiều cao chuẩn zoom = innerHeight − offset */
    const viewportRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState<number>(1);
    const [viewportWidth, setViewportWidth] = useState<number>(0);
    const [standardZoomHeightPx, setStandardZoomHeightPx] = useState(0);

    const roomW = room ? n(room.width) : 0;
    const roomH = room ? n(room.height) : 0;
    const fitScaleWidth =
        roomW > 0 && viewportWidth > 0 ? viewportWidth / roomW : Infinity;
    const fitScaleHeight =
        roomH > 0 && standardZoomHeightPx > 0
            ? standardZoomHeightPx / roomH
            : Infinity;
    const fitScale = Math.min(fitScaleWidth, fitScaleHeight);

    // Giới hạn scale: vừa khung ngang (viewport) vừa khung cao (100vh − 300px), trong [ZOOM_MIN, ZOOM_MAX]
    const scaleMax =
        room && roomW > 0 && roomH > 0 && Number.isFinite(fitScale)
            ? Math.min(ZOOM_MAX, fitScale)
            : ZOOM_MAX;
    const scaleClamped = Math.max(ZOOM_MIN, Math.min(scaleMax, scale));

    useEffect(() => {
        const viewport = viewportRef.current;
        if (!viewport) return;
        const obs = new ResizeObserver((entries) => {
            setViewportWidth(entries[0].contentRect.width);
        });
        obs.observe(viewport);
        return () => obs.disconnect();
    }, []);

    useEffect(() => {
        const update = () =>
            setStandardZoomHeightPx(
                Math.max(0, window.innerHeight - ZOOM_VIEWPORT_HEIGHT_OFFSET_PX),
            );
        update();
        window.addEventListener("resize", update);
        return () => window.removeEventListener("resize", update);
    }, []);

    // Đồng bộ scale khi room / viewport / chuẩn cao 100vh−300 thay đổi
    useEffect(() => {
        if (!room || !Number.isFinite(fitScale)) return;
        setScale((prev) => {
            if (prev === 1) return Math.min(1, fitScale);
            return Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, Math.min(prev, fitScale)));
        });
    }, [room?.width, room?.height, viewportWidth, standardZoomHeightPx, fitScale]);

    const handleZoom = (delta: number) => {
        setScale((prev) => Math.max(ZOOM_MIN, Math.min(scaleMax, prev + delta)));
    };

    const handleWheel = (e: React.WheelEvent) => {
        if (!e.ctrlKey && !e.metaKey) return;
        e.preventDefault();
        const delta = e.deltaY > 0 ? -ZOOM_STEP : ZOOM_STEP;
        handleZoom(delta);
    };

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !room) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        canvas.width = n(room.width) * scaleClamped;
        canvas.height = n(room.height) * scaleClamped;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawRoom(ctx, room, scaleClamped);
    }, [room, scaleClamped]);

    const chairs = room?.items?.filter(i => i.type === "chair") ?? [];
    const canvasWidth = room ? n(room.width) * scaleClamped : 0;
    const canvasHeight = room ? n(room.height) * scaleClamped : 0;

    const renderChair = (chair: IRoomItem) => {
        const rotationDeg = getChairRotationDeg(chair);
        if (type === "create-room") {
            return <ChairFormUi item={chair} scale={scaleClamped} rotationDeg={rotationDeg} />
        } else if (type === "view-user") {
            return <ChairViewUi
                item={chair}
                scale={scaleClamped}
                rotationDeg={rotationDeg}
                layoutUser={layoutUser ?? []}
            />
        } else if (type === "device-identification") {
            return <ChairDeviceIdentificationUi item={chair} scale={scaleClamped} rotationDeg={rotationDeg} />
        }

        return null
    }

    return (
        <div className="relative flex flex-col w-full rounded-lg">
            {/* Thanh zoom: giới hạn theo viewport ngang + chuẩn cao 100vh−300px */}
            <div className="flex items-center gap-1 shrink-0 p-2">
                <Button
                    onClick={() => handleZoom(-ZOOM_STEP)}
                    disabled={scaleClamped <= ZOOM_MIN}
                    type="button"
                    variant="outline"
                    size="sm"
                >
                    -
                </Button>
                <span className="text-xs text-white min-w-16 text-center tabular-nums">
                    {Math.round(scaleClamped * 100)}%
                </span>
                <Button
                    type="button"
                    onClick={() => handleZoom(ZOOM_STEP)}
                    disabled={scaleClamped >= scaleMax}
                    variant="outline"
                    size="sm"
                >
                    +
                </Button>
            </div>
            {/* Viewport giới hạn bằng kích thước cha, scroll khi zoom lớn */}
            <div
                ref={viewportRef}
                className="hide-scrollbar overflow-auto flex-1 min-h-60 w-full"
                onWheel={handleWheel}
            >
                <div
                    style={{
                        position: "relative",
                        width: canvasWidth,
                        height: canvasHeight,
                        minWidth: "min-content",
                    }}
                >
                    <canvas
                        ref={canvasRef}
                        style={{ display: "block", maxWidth: "100%" }}
                    />

                    {/* Overlay chứa tất cả ghế dưới dạng div */}
                    <div
                        style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            width: canvasWidth,
                            height: canvasHeight,
                        }}
                    >
                        {chairs.map((chair) => (
                            <Fragment key={chair.id} >
                                {
                                    renderChair(chair)
                                }
                            </Fragment>
                        ))}
                    </div>
                </div>

                {
                    chairs.length === 0 &&
                    <Empty
                        text="Sơ đồ phòng hợp trống"
                    />
                }
            </div>
        </div>
    );
}