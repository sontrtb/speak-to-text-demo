import keyQuery from "@/apis/keyQuery";
import { IMeeting } from "@/apis/meeting";
import { layoutUser, roomDetail } from "@/apis/room";
import RoomLayout from "@/components/room-layout/room-canvas";
import { useUserMeeting } from "@/pages/metting-room/providers/user-metting-provider";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

interface IRoomLayoutWelcome {
    meeting: IMeeting
}

function RoomLayoutWelcome(props: IRoomLayoutWelcome) {
    const { meeting } = props;

    const { members } = useUserMeeting()

    const roomDetailQuery = useQuery({
        queryFn: () => roomDetail(meeting.roomId!),
        queryKey: [keyQuery.roomDetail, meeting.roomId!]
    })
    const roomData = roomDetailQuery.data?.data

    const layoutUserQuery = useQuery({
        queryFn: () => layoutUser(meeting.id),
        queryKey: [keyQuery.layoutUser, meeting.id]
    })
    const layoutUserData = layoutUserQuery.data?.data

    const layoutUserDataConvert = useMemo(() => {
        return layoutUserData?.map(layout => {
            const user = members?.find(u => u.id === layout.id)

            return { ...layout, ...user }
        })
    }, [members, layoutUserData])

    return (
        <RoomLayout
            room={roomData}
            type="view-user-welcome"
            layoutUser={layoutUserDataConvert}
        />
    )
}

export default RoomLayoutWelcome