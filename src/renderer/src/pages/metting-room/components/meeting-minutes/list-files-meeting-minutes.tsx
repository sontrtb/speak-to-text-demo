import type { IFilesCommon } from "@/apis/meeting";
import FileItemMeetingMinutes from "./file-item-meeting-minutes";
import { Button } from "@/components/ui/button";
import { FileText, Bell, ClipboardList, FileSignature } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { useMeeting } from "../../providers/metting-provider";
import { exportSummaryMeeting, generateBienBanLamViec, generatePhieuGiaoViec, thongBaoKetLuan } from "@/apis/meeting-minutes";
import { ScrollArea } from "@/components/ui/scroll-area";

interface IListFilesMeetingMinutes {
    setFileSelected: React.Dispatch<React.SetStateAction<IFilesCommon | undefined>>
    listFilesCommon: IFilesCommon[]
    onRefech: () => void
}

function ListFilesMeetingMinutes(props: IListFilesMeetingMinutes) {
    const { setFileSelected, listFilesCommon, onRefech } = props

    const { meeting } = useMeeting()

    const exportSummaryMeetingMutation = useMutation({
        mutationFn: exportSummaryMeeting,
        onSuccess: onRefech
    })

    const thongBaoKetLuanMutation = useMutation({
        mutationFn: thongBaoKetLuan,
        onSuccess: onRefech
    })

    const generatePhieuGiaoViecMutation = useMutation({
        mutationFn: generatePhieuGiaoViec,
        onSuccess: onRefech
    })

    const generateBienBanLamViecMutation = useMutation({
        mutationFn: generateBienBanLamViec,
        onSuccess: onRefech
    })

    return (
        <div>
            <div className="flex gap-4 mb-4">
                <Button
                    className="flex-1"
                    onClick={() => {
                        exportSummaryMeetingMutation.mutate(meeting.id)
                    }}
                    isLoading={exportSummaryMeetingMutation.isPending}
                >
                    <FileText />
                    Xuất biên bản cuộc họp
                </Button>
                <Button
                    className="flex-1"
                    onClick={() => {
                        thongBaoKetLuanMutation.mutate(meeting.id)
                    }}
                    isLoading={thongBaoKetLuanMutation.isPending}
                >
                    <Bell />
                    Xuất thông báo kết luận
                </Button>
            </div>
            <div className="flex gap-4 mb-4">
                <Button
                    className="flex-1"
                    onClick={() => {
                        generatePhieuGiaoViecMutation.mutate(meeting.id)
                    }}
                    isLoading={generatePhieuGiaoViecMutation.isPending}
                >
                    <ClipboardList />
                    Xuất phiếu giao việc
                </Button>
                <Button
                    className="flex-1"
                    onClick={() => {
                        generateBienBanLamViecMutation.mutate(meeting.id)
                    }}
                    isLoading={generateBienBanLamViecMutation.isPending}
                >
                    <FileSignature />
                    Xuất biên bản làm việc
                </Button>
            </div>

            <ScrollArea className="h-[calc(100vh-260px)]">
                {
                    listFilesCommon.map(f => (
                        <FileItemMeetingMinutes
                            file={f}
                            key={f.id}
                            setFileSelected={setFileSelected}
                        />
                    ))
                }
            </ScrollArea>
        </div>
    )
}

export default ListFilesMeetingMinutes