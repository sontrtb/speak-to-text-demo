import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import type { ReactNode } from "react"

interface IIotItemControl {
    name: string;
    status: boolean;
    icon: ReactNode;
    unit?: string;
    unitText?: string;
    valueMax?: number;
    valueMin?: number;
    value?: number;
}

function IotItemControl(props: IIotItemControl) {
    const { name, status, unit, valueMax, valueMin, value, icon, unitText } = props

    return (
        <Card className="shadow-none mb-4">
            <CardContent>
                <div className="flex items-center justify-between">
                    <div className="flex gap-4 items-center">
                        <div className="h-12 bg-blue-50 w-12 rounded-full flex justify-center items-center">
                            {icon}
                        </div>
                        <div>
                            <p className="font-semibold">{name}</p>
                            <p className="text-xs text-gray-600">{status ? "Đang bật" : "Đang tắt" }</p>
                        </div>
                    </div>

                    <Switch />
                </div>

                {
                    unit && (
                        <div
                            className="touch-none"
                            onPointerDownCapture={(e) => e.stopPropagation()}
                            onPointerMoveCapture={(e) => e.stopPropagation()}
                        >
                            <Separator className="my-4" />

                            <div className="flex justify-between mb-2">
                                <p className="text-sm text-gray-600">{unitText}</p>
                                <p className="text-sm">{value}{unit}</p>
                            </div>
                            <Slider defaultValue={[value ?? 0]} max={valueMax} min={valueMin} step={1} />
                        </div>
                    )
                }
            </CardContent>
        </Card>
    )
}

export default IotItemControl