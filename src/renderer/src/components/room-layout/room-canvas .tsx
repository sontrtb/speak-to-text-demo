import type { ILayoutUser, IRoomDetail, IRoomItem, TableType } from "@/apis/room";
import { useRef, useEffect, useState, Fragment } from "react";
import ChairFormUi from "./chair-form-ui";
import ChairViewUi from "./chair-view-ui";

interface RoomLayoutProps {
    room: IRoomDetail | undefined;
    isView?: boolean;
    layoutUser?: ILayoutUser[];
}

export const n = (v: number | string): number => Number(v);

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

    const grad = ctx.createLinearGradient(-width / 2, -height / 2, width / 2, height / 2);
    grad.addColorStop(0, "#c8955e");
    grad.addColorStop(0.4, "#b07d45");
    grad.addColorStop(0.7, "#c8955e");
    grad.addColorStop(1, "#9a6530");

    ctx.fillStyle = grad;
    ctx.strokeStyle = "#7a4e28";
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
    const { room, isView, layoutUser } = props

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState<number>(1);

    useEffect(() => {
        const container = containerRef.current;
        if (!container || !room) return;
        const obs = new ResizeObserver((entries) => {
            const w = entries[0].contentRect.width;
            setScale(Math.min(1, w / n(room.width)));
        });
        obs.observe(container);
        return () => obs.disconnect();
    }, [room]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !room) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        canvas.width = n(room.width) * scale;
        canvas.height = n(room.height) * scale;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawRoom(ctx, room, scale);
    }, [room, scale]);

    const chairs = room?.items?.filter(i => i.type === "chair") ?? [];
    const canvasWidth = room ? n(room.width) * scale : 0;
    const canvasHeight = room ? n(room.height) * scale : 0;

    return (
        <div ref={containerRef} className="bg-white">
            {/* Wrapper giữ canvas + div ghế cùng tọa độ */}
            <div
                style={{
                    position: "relative",
                    width: canvasWidth,
                    height: canvasHeight,
                    maxWidth: "100%",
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
                                isView ?
                                    <ChairViewUi
                                        item={chair}
                                        scale={scale}
                                        layoutUser={layoutUser ?? []}
                                    /> :
                                    <ChairFormUi item={chair} scale={scale} />
                            }
                        </Fragment>
                    ))}
                </div>
            </div>
        </div>
    );
}