import { layoutUser, roomDetail } from "@/apis/room"
import RoomLayout from "@/components/room-layout/room-canvas"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useMeeting } from "../../providers/metting-provider"
import keyQuery from "@/apis/keyQuery"
import type { IUserMeeting } from "@/apis/meeting"
import { useMemo } from "react"

function MeetingRoomDiagram() {
    const { meeting } = useMeeting()

    const roomDetailQuery = useQuery({
        enabled: !!meeting.roomId,
        queryFn: () => roomDetail(meeting.roomId!),
        queryKey: [keyQuery.roomDetail, meeting.roomId!]
    })
    const roomData = roomDetailQuery.data?.data

    const layoutUserQuery = useQuery({
        queryFn: () => layoutUser(meeting.id),
        queryKey: [keyQuery.layoutUser, meeting.roomId!]
    })
    const layoutUserData = layoutUserQuery.data?.data

    const queryClient = useQueryClient()
    const personalMeeting: IUserMeeting[] | undefined = (queryClient.getQueryData<{ data: IUserMeeting[] }>([keyQuery.getPersonalMeeting, meeting.id]))?.data
    
    const layoutUserDataConvert = useMemo(() => {
        return layoutUserData?.map(layout => {
            const user = personalMeeting?.find(u => u.id === layout.id)

            return {...layout, ...user}
        })
    }, [personalMeeting, layoutUserData])

    return (
        <div className="flex items-center w-full h-full justify-center">
            <RoomLayout
                room={roomData}
                type="view-user"
                layoutUser={layoutUserDataConvert}
            />
        </div>
    )
}

export default MeetingRoomDiagram