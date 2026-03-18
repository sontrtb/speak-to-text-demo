import type { ILayoutUser, IRoomDetail, IRoomItem, TableType } from "@/apis/room";
import { useRef, useEffect, useState, Fragment } from "react";
import ChairFormUi from "./chair-form-ui";
import ChairViewUi from "./chair-view-ui";
import ChairDeviceIdentificationUi from "./chair-device-identification-ui";

interface RoomLayoutProps {
    room: IRoomDetail | undefined;
    type: "create-room" | "view-user" | "device-identification";
    layoutUser?: ILayoutUser[];
}

export const n = (v: number | string): number => Number(v);

const ZOOM_MIN = 0.25;
const ZOOM_MAX = 3;
const ZOOM_STEP = 0.2;

function resolveTableType(style: string, roomTableType: TableType): TableType {
    if (style === "round" || style === "rectangle" || style === "ellipse") {
        return style as TableType;
    }
    return roomTableType;
}

function drawGrid(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    ctx.save();
    ctx.strokeStyle = "rgba(148,163,184,0.13)";
    ctx.lineWidth = 1;
    const step = 40;
    for (let x = 0; x <= w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y <= h; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    ctx.restore();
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

    ctx.fillStyle = "#9e8475";
    ctx.strokeStyle = "#7a6e66";
    ctx.lineWidth = 2.5;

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

function getNearestTableRotationDeg(chair: IRoomItem, tables: IRoomItem[]): number {
    if (tables.length === 0) return n(chair.rotation ?? 0);

    const cw = n(chair.width);
    const ch = n((chair as unknown as { height?: number | string }).height ?? chair.width);
    const cx = n(chair.x) + cw / 2;
    const cy = n(chair.y) + ch / 2;

    let nearest = tables[0];
    let bestDist = Number.POSITIVE_INFINITY;

    for (const t of tables) {
        const tw = n(t.width);
        const th = n(t.height);
        const tx = n(t.x) + tw / 2;
        const ty = n(t.y) + th / 2;

        const dx = tx - cx;
        const dy = ty - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 < bestDist) {
            bestDist = d2;
            nearest = t;
        }
    }

    const tw = n(nearest.width);
    const th = n(nearest.height);
    const tx = n(nearest.x) + tw / 2;
    const ty = n(nearest.y) + th / 2;

    const dx = tx - cx;
    const dy = ty - cy;
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

    // Icon ghế hiện tại đang hướng "lên trên" (trục -Y). Cần xoay để hướng vào vector tới bàn.
    return angleDeg + 90;
}

function drawRoom(
    ctx: CanvasRenderingContext2D,
    room: IRoomDetail,
    scale: number
): void {
    const width = n(room.width);
    const height = n(room.height);
    const items = room.items ?? [];

    ctx.save();
    ctx.scale(scale, scale);

    drawGrid(ctx, width, height);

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
    const containerRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState<number>(1);
    const [containerWidth, setContainerWidth] = useState<number>(0);

    // Giới hạn scale: không vượt quá kích thước cha (fit width) và nằm trong [ZOOM_MIN, ZOOM_MAX]
    const scaleMax = room && containerWidth > 0
        ? Math.min(ZOOM_MAX, containerWidth / n(room.width))
        : ZOOM_MAX;
    const scaleClamped = Math.max(ZOOM_MIN, Math.min(scaleMax, scale));

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;
        const obs = new ResizeObserver((entries) => {
            setContainerWidth(entries[0].contentRect.width);
        });
        obs.observe(container);
        return () => obs.disconnect();
    }, []);

    // Đồng bộ scale khi room hoặc container thay đổi (fit width lần đầu)
    useEffect(() => {
        if (!room || containerWidth <= 0) return;
        const fitScale = containerWidth / n(room.width);
        setScale((prev) => {
            if (prev === 1) return Math.min(1, fitScale);
            return Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, Math.min(prev, fitScale)));
        });
    }, [room?.width, containerWidth]);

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
    const tables = room?.items?.filter(i => i.type === "table") ?? [];
    const canvasWidth = room ? n(room.width) * scaleClamped : 0;
    const canvasHeight = room ? n(room.height) * scaleClamped : 0;

    const renderChair = (chair: IRoomItem) => {
        const rotationDeg = getNearestTableRotationDeg(chair, tables);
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
        <div ref={containerRef} className="bg-white relative flex flex-col min-h-0 h-full w-full">
            {/* Thanh zoom: giới hạn bởi kích thước cha */}
            <div className="flex items-center gap-1 shrink-0 py-1 px-1 border-b border-slate-200/80">
                <button
                    type="button"
                    onClick={() => handleZoom(-ZOOM_STEP)}
                    disabled={scaleClamped <= ZOOM_MIN}
                    className="size-8 rounded border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none inline-flex items-center justify-center font-medium"
                    aria-label="Thu nhỏ"
                >
                    −
                </button>
                <span className="text-xs text-slate-500 min-w-[4rem] text-center tabular-nums">
                    {Math.round(scaleClamped * 100)}%
                </span>
                <button
                    type="button"
                    onClick={() => handleZoom(ZOOM_STEP)}
                    disabled={scaleClamped >= scaleMax}
                    className="size-8 rounded border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none inline-flex items-center justify-center font-medium"
                    aria-label="Phóng to"
                >
                    +
                </button>
            </div>
            {/* Viewport giới hạn bằng kích thước cha, scroll khi zoom lớn */}
            <div
                className="overflow-auto flex-1 min-h-[240px] w-full"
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
            </div>
        </div>
    );
}