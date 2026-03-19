import { useState, type ReactNode } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { Lightbulb, Power, Projector, Settings, Speaker, Thermometer, Wind } from "lucide-react"
import {
    Drawer,
    DrawerContent,
    DrawerTrigger,
} from "@/components/ui/drawer"
import IotItemControl from "./iot-item-control"
import { useUserMeeting } from "../../providers/user-metting-provider"
import IotMicro from "./iot-micro"
import type { IDeviceType, IVoiceCommand } from "@/apis/voice-command"

type IotControlItem = {
    name: string;
    status: boolean;
    icon: ReactNode;
    unit?: string;
    unitText?: string;
    valueMax?: number;
    valueMin?: number;
    value?: number;
}

// Index mapping: light=0, ac=1, screen/projector=2, speaker=3
const DEVICE_TYPE_INDEX: Record<IDeviceType, number> = {
    light: 0,
    ac: 1,
    screen: 2,
    projector: 2,
    speaker: 3,
}

const INITIAL_IOT_CONTROLS: IotControlItem[] = [
    {
        name: "Đèn phòng họp",
        status: true,
        unitText: "Độ sáng",
        unit: "%",
        valueMax: 100,
        valueMin: 0,
        value: 75,
        icon: <Lightbulb size={22} className="text-yellow-500" />
    },
    {
        name: "Điều hòa",
        status: true,
        unitText: "Nhiệt độ",
        unit: "°C",
        valueMax: 30,
        valueMin: 16,
        value: 28,
        icon: <Wind size={22} className="text-blue-500" />
    },
    {
        name: "Máy chiếu",
        status: true,
        icon: <Projector size={22} className="text-gray-500" />
    },
    {
        name: "Loa phòng họp",
        status: true,
        unitText: "Âm lượng",
        unit: "%",
        valueMax: 100,
        valueMin: 0,
        value: 30,
        icon: <Speaker size={22} className="text-green-500" />
    },
    // {
    //     name: "Hệ thống micro",
    //     status: true,
    //     icon: <Mic size={22} className="text-red-500" />
    // }
]

function IotControl() {
    const { isMainMember } = useUserMeeting()
    const [drawerOpen, setDrawerOpen] = useState(false)
    const [iotControls, setIotControls] = useState<IotControlItem[]>(INITIAL_IOT_CONTROLS)

    const infor = [
        {
            name: "Nhiệt độ",
            value: `${iotControls[1].value}°C`,
            icon: Thermometer,
            color: "text-primary",
            border: "border-blue-200"
        },
        // {
        //     name: "Kết nối",
        //     value: "Tốt",
        //     icon: Wifi,
        //     color: "text-primary",
        //     border: "border-blue-200"
        // },
        {
            name: "Thiết bị",
            value: "4/4",
            icon: Power,
            color: "text-primary",
            border: "border-blue-200"
        }
    ]

    const handleVoiceCommand = (commands: IVoiceCommand[]) => {
        setIotControls(prev => {
            const updated = [...prev]

            for (const cmd of commands) {
                const baseIndex = DEVICE_TYPE_INDEX[cmd.deviceType]
                if (baseIndex === undefined) continue

                const targetIndex = (cmd.deviceIndex != null)
                    ? baseIndex + cmd.deviceIndex
                    : baseIndex
                if (targetIndex < 0 || targetIndex >= updated.length) continue

                const item = { ...updated[targetIndex] }

                console.log('[IOT] Processing:', {
                    action: cmd.action,
                    value: cmd.value,
                    deviceType: cmd.deviceType,
                    targetIndex,
                    before: { status: item.status, value: item.value }
                })

                if (cmd.action === 'toggle') {
                    item.status = cmd.value
                } else if (cmd.action === 'setValue') {
                    const min = item.valueMin ?? 0
                    const max = item.valueMax ?? 100
                    item.value = Math.min(max, Math.max(min, cmd.value))
                } else if (cmd.action === 'increaseValue') {
                    const max = item.valueMax ?? 100
                    item.value = Math.min(max, (item.value ?? 0) + cmd.value)
                } else if (cmd.action === 'decreaseValue') {
                    const min = item.valueMin ?? 0
                    item.value = Math.max(min, (item.value ?? 0) - cmd.value)
                }

                updated[targetIndex] = item
            }

            return updated
        })
    }

    const updateItemStatus = (index: number, status: boolean) => {
        setIotControls(prev => prev.map((item, i) => i === index ? { ...item, status } : item))
    }

    const updateItemValue = (index: number, value: number) => {
        setIotControls(prev => prev.map((item, i) => i === index ? { ...item, value } : item))
    }

    return (
        <>
            <Drawer direction="left" open={drawerOpen} onOpenChange={setDrawerOpen}>
                {
                    isMainMember &&
                    <DrawerTrigger>
                        <div className="fixed z-30 bottom-30 left-0 bg-card rounded-r-xl border">
                            <button className="p-2">
                                <Settings className="text-white" />
                            </button>
                        </div>
                    </DrawerTrigger>
                }

                <DrawerContent>
                    <div className="mt-4 flex justify-center">
                        <Card className="bg-white">
                            <CardHeader>
                                <p className="font-semibold text-xl">Điều khiển thiết bị IOT</p>
                                <p>Quản lý thiết bị trong phòng họp</p>
                            </CardHeader>

                            <CardContent className="p-0">
                                <div className="p-4 bg-linear-to-br from-blue-50 to-indigo-50 border-b border-gray-200 flex gap-4">
                                    {
                                        infor.map((e, index) => (
                                            <div key={index} className={cn("bg-white rounded-lg p-3 border w-[140px]", e.border)}>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <e.icon size={14} className={e.color} />
                                                    <span className="text-xs text-gray-600">{e.name}</span>
                                                </div>
                                                <div className={cn("text-xl font-bold", e.color)}>{e.value}</div>
                                            </div>
                                        ))
                                    }
                                </div>

                                <div className="m-4 h-[calc(100vh-280px)] overflow-scroll hide-scrollbar">
                                    {
                                        iotControls.map((item, index) => (
                                            <IotItemControl
                                                key={index}
                                                {...item}
                                                onStatusChange={(status) => updateItemStatus(index, status)}
                                                onValueChange={(value) => updateItemValue(index, value)}
                                            />
                                        ))
                                    }
                                </div>

                            </CardContent>
                        </Card>
                    </div>
                </DrawerContent>
            </Drawer>

            {
                drawerOpen && (
                    <IotMicro onCommand={handleVoiceCommand} />
                )
            }
        </>
    )
}

export default IotControl