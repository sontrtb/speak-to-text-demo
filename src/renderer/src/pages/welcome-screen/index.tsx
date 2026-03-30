import keyQuery from "@/apis/keyQuery";
import { currentRoomSnapshot } from "@/apis/room";
import { Card, CardContent } from "@/components/ui/card"
import { useDeviceInforStore } from "@/stores/use-device-infor-store";
import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import { MeetingProvider } from "../metting-room/providers/metting-provider";
import { UserMeetingProvider } from "../metting-room/providers/user-metting-provider";
import RoomLayoutWelcome from "./components/room-layout-welcome";
import ListUserWellcome from "./components/list-user-welcome";
import UserSelectWellcome from "./components/user-select-wellcome";
import { useEffect } from "react";
import useUserSelectWelcomeScreen from "@/stores/use-user-select-welcome-screen";

function WelcomeScreen() {
    const { deviceInfor } = useDeviceInforStore();

    const {
        userSelectWelcomeScreen,
        upsertUserSelectWelcomeScreen,
        removeExpiredUserSelectWelcomeScreen,
    } = useUserSelectWelcomeScreen();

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
    const meeting = currentRoomSnapshotData?.meeting

    useEffect(() => {
        if (!meeting) return;

        const unsub = window.faceEmbedding.onNewFaceDetected((data) => {
            console.log("onNewFaceDetected", data.userName)
            if (data.userName !== "anonymous") {
                upsertUserSelectWelcomeScreen({
                    userName: data.userName,
                    timeStart: new Date().getTime(),
                })
            }
        })

        void window.faceEmbedding.enable().catch((err) => {
            console.error('faceEmbedding.enable failed:', err)
        })

        return () => {
            unsub()
            window.faceEmbedding.disable()
        }
    }, [meeting, upsertUserSelectWelcomeScreen])

    // Tự xoá các “check” user sau 30 giây dựa trên `timeStart`
    useEffect(() => {
        if (!meeting) return;

        const intervalId = window.setInterval(() => {
            removeExpiredUserSelectWelcomeScreen(30_000)
        }, 1000)

        return () => {
            window.clearInterval(intervalId)
        }
    }, [meeting, removeExpiredUserSelectWelcomeScreen])

    // render
    if (currentRoomSnapshotQuery.isLoading) {
        return (
            <div className="text-text pt-20 text-center">Đang tải cuộc họp...</div>
        )
    }

    if (!meeting) {
        return (
            <div className="text-text pt-20 text-center">Không có cuộc họp nào trong thời gian này</div>
        )
    }

    return (
        <MeetingProvider meeting={meeting}>
            <UserMeetingProvider>
                <div className="min-h-screen flex items-center justify-center">
                    <Card className="w-[95vw]">
                        <CardContent className="grid grid-cols-8 gap-4">
                            <div className="col-span-5">
                                <RoomLayoutWelcome meeting={meeting} />
                            </div>
                            <div className="col-span-3">
                                {
                                    userSelectWelcomeScreen.length > 0 ?
                                        <UserSelectWellcome /> :
                                        <ListUserWellcome />
                                }
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </UserMeetingProvider>
        </MeetingProvider>
    )
}

export default WelcomeScreen