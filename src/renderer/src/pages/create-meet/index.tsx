import Title from "@/components/ui/title"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Info, LayoutDashboard, Users, Vote } from "lucide-react"
import InforMeet from "./components/infor-meet"
import Members from "./components/members"
import Voting from "./components/voting"
import RoomMap from "./components/room-map"
import { createRoomSchema } from "./validaton"
import type { ICreateRoomForm } from "./validaton";
import { yupResolver } from "@hookform/resolvers/yup"
import { FormProvider, useForm, useWatch } from "react-hook-form"
import type { SubmitHandler } from "react-hook-form";
import { Button } from "@/components/ui/button"
import { errorToast, successToast } from "@/lib/toast"
import { useMutation, useQuery } from "@tanstack/react-query"
import { createRoom, roomDetail } from "@/apis/room"
import { useNavigate } from "react-router-dom"
import { Card, CardContent } from "@/components/ui/card"
import moment from "moment"
import keyQuery from "@/apis/keyQuery"

function CreateMeet() {
    const navigate = useNavigate()


    const form = useForm({
        resolver: yupResolver(createRoomSchema),
        defaultValues: {
            votes: []
        },
    })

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

    const createRoomMutation = useMutation({
        mutationFn: createRoom,
        onSuccess: () => {
            successToast("Tạo mới thành công")
            navigate("/dashboard")
        },
    })

    const validationData = (data: ICreateRoomForm) => {
        const isChuTri = data.personal?.find(d => d.isChuTri)
        if (!data.expectedStartTime) {
            errorToast("Vui lòng chọn thời gian bắt đầu")
            return false
        }

        if (moment(data.expectedStartTime).isBefore(moment())) {
            errorToast("Thời gian bắt đầu không được ở quá khứ")
            return false
        }
        if (!isChuTri) {
            errorToast("Vui lòng chọn người chủ trì")
            return false
        }

        const isRoom = data.roomId
        if (!isRoom) {
            errorToast("Vui lòng chọn phòng")
            return false
        }

        const isName = data.name && data.name.length > 0
        if (!isName) {
            errorToast("Vui lòng nhập tên cuộc họp")
            return false
        }

        if ((roomSelected?.items?.length ?? 0) < (data.personal?.length ?? 0)) {
            errorToast("Số người vượt quá số ghế ngồi")
            return false
        }

        if (data.personal?.length !== data.roomLayouts?.length) {
            errorToast("Vui lòng sắp xếp hết vị trí chỗ ngồi")
            return false
        }

        return true;
    }

    const onSubmit: SubmitHandler<ICreateRoomForm> = (data) => {
        if (!validationData(data)) return;

        const expectedStartTime = data.expectedStartTime ? moment(data.expectedStartTime) : undefined

        const newExpectedStartTime = expectedStartTime ? moment.utc({
            year: expectedStartTime.year(),
            month: expectedStartTime.month(),
            date: expectedStartTime.date(),
            hour: expectedStartTime.hour(),
            minute: expectedStartTime.minute(),
            second: expectedStartTime.second(),
        }).toDate() : undefined
        createRoomMutation.mutate({ ...data, expectedStartTime: newExpectedStartTime })
    }

    return (
        <FormProvider {...form}>
            <Card className="m-4 py-0 pb-3 overflow-hidden">
                <CardContent>
                    <form className="p-4" onSubmit={form.handleSubmit(onSubmit)}>
                        <Title>Tạo cuộc họp mới</Title>

                        <Separator className="my-4" />

                        <Tabs defaultValue="infor">
                            <TabsList>
                                <TabsTrigger value="infor">
                                    <Info />
                                    Thông tin cuộc họp
                                </TabsTrigger>
                                <TabsTrigger value="members">
                                    <Users />
                                    Thành viên
                                </TabsTrigger>
                                <TabsTrigger value="voting">
                                    <Vote />
                                    Biểu quyết
                                </TabsTrigger>
                                <TabsTrigger value="room-map">
                                    <LayoutDashboard />
                                    Sơ đồ phòng họp
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent value="infor" forceMount className="data-[state=inactive]:hidden">
                                <InforMeet form={form as any} />
                            </TabsContent>
                            <TabsContent value="members" forceMount className="data-[state=inactive]:hidden">
                                <Members form={form as any} />
                            </TabsContent>
                            <TabsContent value="voting" forceMount className="data-[state=inactive]:hidden">
                                <Voting />
                            </TabsContent>
                            <TabsContent value="room-map" forceMount className="data-[state=inactive]:hidden">
                                <RoomMap roomSelected={roomSelected} form={form} />
                            </TabsContent>
                        </Tabs>

                        <Button
                            className="mt-2 float-right"
                            type="submit"
                            isLoading={createRoomMutation.isPending}
                        >
                            + Tạo cuộc họp
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </FormProvider>
    )
}

export default CreateMeet