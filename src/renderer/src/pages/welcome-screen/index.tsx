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
import useUserSelectRoomLayout from "@/stores/use-user-select-room-layout";
import UserSelectWellcome from "./components/user-select-wellcome";

function WelcomeScreen() {
    const { deviceInfor } = useDeviceInforStore();

    const { userSelectRoomLayout } = useUserSelectRoomLayout();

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

    if (!meeting) {
        return (
            <div>Đang tải...</div>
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
                                    userSelectRoomLayout ?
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