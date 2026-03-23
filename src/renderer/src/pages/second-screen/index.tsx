import logoBca from "@/assets/logo_bca.png";
import { useState } from "react";
import bgSecondScreen from "@/assets/img/bg_second_screen.png";
import { useQuery } from "@tanstack/react-query";
import keyQuery from "@/apis/keyQuery";
import { currentRoomSnapshot } from "@/apis/room";
import { useDeviceInforStore } from "@/stores/use-device-infor-store";


function SecondScreenPage() {
    const {deviceInfor} = useDeviceInforStore();

    const [name] = useState("Đại úy: Nguyễn Văn A")

    const currentRoomSnapshotQuery = useQuery({
        queryKey: [keyQuery.currentRoomSnapshot],
        queryFn: () => currentRoomSnapshot({
            roomCode: deviceInfor!.roomId!,
            deviceId: deviceInfor!.deviceId!,
            now: new Date(),
        }),
        enabled: !!deviceInfor?.roomId && !!deviceInfor!.deviceId
    })

    console.log("currentRoomSnapshotQuery", currentRoomSnapshotQuery.data, "sds")

    return (
        <div
            className="min-h-screen w-screen flex justify-center flex-col items-center bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url(${bgSecondScreen})` }}
        >
            <img
                src={logoBca}
                alt="Logo C06 Bộ Công an"
                className="w-60 h-60 object-contain mb-6"
            />

            {
                name.length > 0 &&
                <>
                    <h1 className="text-7xl font-bold text-[#FFF200] mb-4 tracking-tight">
                        {name}
                    </h1>
                    <p className="text-5xl mt-4 text-[#FFF200]">Phó đội trưởng</p>
                </>
            }

            <div className="h-40" />
        </div>
    )
}

export default SecondScreenPage