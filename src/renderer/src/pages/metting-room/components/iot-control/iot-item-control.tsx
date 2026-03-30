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
    onStatusChange?: (status: boolean) => void;
    onValueChange?: (value: number) => void;
}

function IotItemControl(props: IIotItemControl) {
    const { name, status, unit, valueMax, valueMin, value, icon, unitText, onStatusChange, onValueChange } = props

    return (
        <Card className="shadow-none mb-4 bg-white">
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

                    <Switch checked={status} onCheckedChange={onStatusChange} />
                </div>

                {
                    valueMax != null && valueMin != null && (
                        <div
                            className="touch-none"
                            onPointerDown={(e) => e.stopPropagation()}
                            onPointerMove={(e) => e.stopPropagation()}
                        >
                            <Separator className="my-4" />

                            <div className="flex justify-between mb-2">
                                <p className="text-sm text-gray-600">{unitText}</p>
                                <p className="text-sm">{value}{unit}</p>
                            </div>
                            <Slider
                                value={[value ?? valueMin]}
                                max={valueMax}
                                min={valueMin}
                                step={1}
                                onValueChange={(vals) => onValueChange?.(vals[0])}
                            />
                        </div>
                    )
                }
            </CardContent>
        </Card>
    )
}

export default IotItemControl