import { useState } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { Lightbulb, Mic, Power, Projector, Settings, Speaker, Thermometer, Wifi, Wind } from "lucide-react"
import {
    Drawer,
    DrawerContent,
    DrawerTrigger,
} from "@/components/ui/drawer"
import IotItemControl from "./iot-item-control"
import { useUserMeeting } from "../../providers/user-metting-provider"
import IotMicro from "./iot-micro"

function IotControl() {
    const { isMainMember } = useUserMeeting()
    const [drawerOpen, setDrawerOpen] = useState(false)

    const infor = [
        {
            name: "Nhiệt độ",
            value: "24C",
            icon: Thermometer,
            color: "text-blue-600",
            border: "border-blue-200"
        },
        {
            name: "Kết nối",
            value: "Tốt",
            icon: Wifi,
            color: "text-green-600",
            border: "border-green-200"
        },
        {
            name: "Thiết bị",
            value: "4/5",
            icon: Power,
            color: "text-violet-600",
            border: "border-violet-200"
        }
    ]

    const iotControls = [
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
            unit: "C",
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
        {
            name: "Hệ thống micro",
            status: true,
            icon: <Mic size={22} className="text-red-500" />
        }
    ]

    return (
        <Drawer direction="left" open={drawerOpen} onOpenChange={setDrawerOpen}>
            {
                isMainMember &&
                <DrawerTrigger>
                    <div className="fixed z-30 bottom-30 left-0 bg-white rounded-r-xl border">
                        <button className="p-2">
                            <Settings />
                        </button>
                    </div>
                </DrawerTrigger>
            }

            {drawerOpen && (
                <IotMicro />
            )}

            <DrawerContent>
                <div className="mt-4 flex justify-center">
                    <Card>
                        <CardHeader>
                            <p className="font-semibold text-xl">Điều khiển thiết bị IOT</p>
                            <p>Quản lý thiết bị trong phòng họp</p>
                        </CardHeader>

                        <CardContent className="p-0">
                            <div className="p-4 bg-linear-to-br from-blue-50 to-indigo-50 border-b border-gray-200 flex gap-4">
                                {
                                    infor.map((e, index) => (
                                        <div key={index} className={cn("bg-white rounded-lg p-3 border flex-1", e.border)}>
                                            <div className="flex items-center gap-2 mb-1">
                                                <e.icon size={14} className={e.color} />
                                                <span className="text-xs text-gray-600">Nhiệt độ</span>
                                            </div>
                                            <div className={cn("text-xl font-bold", e.color)}>24°C</div>
                                        </div>
                                    ))
                                }
                            </div>

                            <div className="m-4 h-[calc(100vh-280px)] overflow-scroll hide-scrollbar">
                                {
                                    iotControls.map((item, index) => <IotItemControl key={index} {...item} />)
                                }
                            </div>

                        </CardContent>
                    </Card>
                </div>
            </DrawerContent>
        </Drawer>


    )
}

export default IotControl