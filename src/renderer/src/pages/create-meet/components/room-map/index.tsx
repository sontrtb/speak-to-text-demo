import { Card, CardContent } from "@/components/ui/card"
import type { UseFormReturn } from "react-hook-form"
import type { ICreateRoomForm } from "../../validaton"
import { useWatch } from "react-hook-form"
import keyQuery from "@/apis/keyQuery"
import { useQuery } from "@tanstack/react-query"
import { roomDetail } from "@/apis/room"
import RoomLayout from "../../../../components/room-layout/room-canvas"
import { Separator } from "@/components/ui/separator"
import MemberDrag from "./member-drag"
import { DragDropProvider } from "@dnd-kit/react"
import Empty from "@/components/ui/empty"

function RoomMap({ form }: { form: UseFormReturn<ICreateRoomForm> }) {

    const roomId = useWatch({
        control: form.control,
        name: "roomId",
    })

    const roomDetailQuery = useQuery({
        enabled: !!roomId,
        queryFn: () => roomDetail(roomId!),
        queryKey: [keyQuery.roomDetail, roomId]
    })
    const roomSelected = roomDetailQuery.data?.data

    const personal = useWatch({
        control: form.control,
        name: "personal",
    })

    return (
        <DragDropProvider
            onDragEnd={(event) => {
                if (event.canceled) return;

                const { source, target } = event.operation;
                const roomIdLayout = target?.id as string
                const userData = source?.data
                const userId = source?.id as string

                const initRoomLayout = form.getValues("roomLayouts") ?? []

                // Một người chỉ ngồi một ghế: bỏ user này khỏi mọi ghế đã gán trước đó
                const layoutWithoutThisUser = initRoomLayout.filter((r) => r.userId !== userId)

                const isDuplicate = layoutWithoutThisUser.find((r) => r.roomItemId === roomIdLayout)

                let newRoomLayout: typeof initRoomLayout
                if (isDuplicate) {
                    // Cập nhật user cho ghế đã có người (thay người ngồi)
                    newRoomLayout = layoutWithoutThisUser.map((r) => {
                        if (r.roomItemId === roomIdLayout) {
                            return { ...r, userId, isActive: true, ...userData }
                        }
                        return r
                    })
                } else {
                    // Thêm ghế mới, giữ nguyên các ghế đã gán (trừ ghế cũ của user này đã bỏ ở trên)
                    newRoomLayout = [
                        ...layoutWithoutThisUser,
                        {
                            roomItemId: roomIdLayout,
                            userId: userId,
                            isActive: true,
                            ...userData
                        }
                    ]
                }

                form.setValue("roomLayouts", newRoomLayout)
            }}
        >
            <Card className="h-[calc(100vh-216px)] overflow-hidden">
                <CardContent className="grid grid-cols-3 gap-8">
                    <div className="col-span-1">
                        <h3 className="font-semibold text-text">Danh sách người tham dự</h3>
                        <Separator className="my-4" />
                        {
                            personal?.map(p => (
                                <MemberDrag
                                    key={p.id}
                                    member={p as any}
                                />
                            ))
                        }

                        {(!personal || personal.length === 0) && <Empty text="Chưa chọn người tham gia"/>}
                    </div>
                    <div className="col-span-2 flex flex-col min-h-0">
                        {
                            roomSelected ?
                            <RoomLayout
                                room={roomSelected}
                                type="create-room"
                            /> :
                             <Empty text="Chưa chọn phòng họp"/>
                        }
                    </div>
                </CardContent>
            </Card>
        </DragDropProvider>
    )
}

export default RoomMap