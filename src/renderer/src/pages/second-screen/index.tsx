import logoBca from "@/assets/logo_bca.png";
import bgSecondScreen from "@/assets/img/bg_second_screen.png";
import { useQuery } from "@tanstack/react-query";
import keyQuery from "@/apis/keyQuery";
import { currentRoomSnapshot } from "@/apis/room";
import { useDeviceInforStore } from "@/stores/use-device-infor-store";
import moment from "moment";
import { useEffect } from "react";


function SecondScreenPage() {
    const { deviceInfor } = useDeviceInforStore();

    const now = moment();

    const nowTime = moment.utc({
        year: now.year(),
        month: now.month(),
        date: now.date(),
        hour: now.hour(),
        minute: now.minute(),
        second: now.second(),
    }).toDate();

    const currentRoomSnapshotQuery = useQuery({
        queryKey: [keyQuery.currentRoomSnapshot],
        queryFn: () => currentRoomSnapshot({
            roomCode: deviceInfor!.roomId!,
            deviceId: deviceInfor!.deviceId!,
            now: nowTime,
        }),
        enabled: !!deviceInfor?.roomId && !!deviceInfor!.deviceId
    })
    const currentRoomSnapshotData = currentRoomSnapshotQuery.data?.data

    useEffect(() => {
        const timeOutRefetch = setTimeout(currentRoomSnapshotQuery.refetch, 60000)

        return () => clearTimeout(timeOutRefetch)
    }, [])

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
                currentRoomSnapshotData?.hasMeeting &&
                <>
                    <h1 className="text-7xl font-bold text-[#FFF200] mb-4 tracking-tight">
                        {currentRoomSnapshotData.currentSeat?.participant?.isGuest ?
                            currentRoomSnapshotData.currentSeat?.participant?.displayName :
                            `${currentRoomSnapshotData.currentSeat?.participant?.roleLabel}: Đồng chí ${currentRoomSnapshotData.currentSeat?.participant?.displayName}`
                        }
                    </h1>

                    {
                        !currentRoomSnapshotData.currentSeat?.participant?.isGuest &&
                        <p className="text-5xl mt-4 text-[#FFF200]">{currentRoomSnapshotData.currentSeat?.participant?.account?.title?.name}</p>
                    }
                </>
            }

            <div className="h-40" />
        </div>
    )
}

export default SecondScreenPage