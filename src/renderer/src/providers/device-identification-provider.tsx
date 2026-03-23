import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { createContext, ReactElement, useContext, useEffect, useState } from "react"
import RoomLayout from "@/components/room-layout/room-canvas"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { IRoomItem, listRoom, roomDetail } from "@/apis/room"
import keyQuery from "@/apis/keyQuery"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { assignDevice } from "@/apis/device-identification"
import { errorToast } from "@/lib/toast"
import { useDeviceInforStore } from "@/stores/use-device-infor-store"

const isWebMode = import.meta.env.VITE_MODE === "web"

interface IChairSelectContext {
    chair?: IRoomItem,
    setChair?: (chair: IRoomItem) => void
}

const ChairSelectContext = createContext<IChairSelectContext>({});

export const useChairSelectContext = () => {
    return useContext(ChairSelectContext);
}

function DeviceIdentificationProvider({ children }: { children: ReactElement }) {

    const [isOpen, setIsOpen] = useState(false)

    const queryClient = useQueryClient()

    const { deviceInfor, setDeviceInfor } = useDeviceInforStore()

    const [chairSelected, setChairSelected] = useState<IRoomItem>()

    const listRoomQuery = useQuery({
        queryFn: listRoom,
        queryKey: [keyQuery.listRoom]
    })
    const roomOptions = listRoomQuery.data?.data?.data.map(room => ({ ...room, value: room.code, label: room.name }))

    const roomDetailQuery = useQuery({
        enabled: !!deviceInfor?.roomId,
        queryFn: () => roomDetail(deviceInfor!.roomId!),
        queryKey: [keyQuery.roomDetail, deviceInfor?.roomId]
    })
    const roomDetailSelected = roomDetailQuery.data?.data

    useEffect(() => {
        const init = async () => {
            if (isWebMode) return;

            if (!deviceInfor?.roomId) {
                setIsOpen(true)
                return;
            }

            if (roomDetailQuery.isLoading || roomDetailQuery.isFetching) return;
            if (roomDetailQuery.isError) {
                setIsOpen(true)
                return;
            }
            if (!roomDetailSelected?.items) return;

            const id = await window.device?.getId();

            const matched = roomDetailSelected.items.find(c => c.deviceId === id)

            if(matched) {
                setDeviceInfor({
                    deviceId: matched.deviceId,
                    roomId: matched.roomId
                })
            }

            setIsOpen(!matched)
        }

        init()
    }, [
        deviceInfor?.roomId,
        roomDetailQuery.isLoading,
        roomDetailQuery.isFetching,
        roomDetailQuery.isError,
        roomDetailSelected
    ])

    // thêm thiết bị
    const assignDeviceMutation = useMutation({
        mutationFn: assignDevice,
        onSuccess: async () => {
             const id = await window.device?.getId();
            setDeviceInfor({
                ...deviceInfor,
                deviceId: id
            })
            setIsOpen(false)
            if (deviceInfor?.roomId) {
                queryClient.invalidateQueries({ queryKey: [keyQuery.roomDetail, deviceInfor.roomId] })
            }
        }
    })
    const onSave = async () => {
        const id = await window.device?.getId();

        if (!id) {
            errorToast("Không lấy được id")
            return;
        }

        if (!deviceInfor?.roomId) {
            errorToast("Chưa chọn phòng họp")
            return;
        }

        if (!chairSelected) {
            errorToast("Chưa chọn ghế")
            return;
        }

        assignDeviceMutation.mutate({
            roomCode: deviceInfor.roomId,
            roomItemId: chairSelected.id,
            deviceId: id,
            overwrite: true
        })
    }

    return (
        <ChairSelectContext value={{
            setChair: setChairSelected,
            chair: chairSelected
        }}>
            <div>
                {children}
                <Dialog open={isOpen}>
                    <DialogContent className="max-w-[90vw]! w-[90vw] h-[90vh]" showCloseButton={false}>
                        <DialogHeader>
                            <DialogTitle>Định danh thiết bị</DialogTitle>
                            <DialogDescription>Thiết bị chưa được định danh. Vui lòng cài vị trí máy</DialogDescription>
                        </DialogHeader>

                        <FieldGroup>
                            <Field>
                                <FieldLabel className="text-black">Chọn phòng họp</FieldLabel>
                                <Select
                                    value={deviceInfor?.roomId}
                                    onValueChange={(value) => {
                                        setDeviceInfor({ roomId: value })
                                    }}
                                >
                                    <SelectTrigger className="w-full text-black data-placeholder:text-gray-500!">
                                        <SelectValue className="placeholder-gray-500!" placeholder="-- Chọn phòng họp --" />
                                    </SelectTrigger>

                                    <SelectContent>
                                        {roomOptions?.map((opt) => (
                                            <SelectItem key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </Field>

                            <Field>
                                <FieldLabel>Chọn phòng họp</FieldLabel>
                                <div className="h-[calc(90vh-260px)]">
                                    <RoomLayout
                                        room={roomDetailSelected}
                                        type="device-identification"
                                    />
                                </div>
                            </Field>
                        </FieldGroup>

                        <DialogFooter className="mt-4">
                            <Button onClick={onSave}>
                                Lưu
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </ChairSelectContext>
    )
}

export default DeviceIdentificationProvider