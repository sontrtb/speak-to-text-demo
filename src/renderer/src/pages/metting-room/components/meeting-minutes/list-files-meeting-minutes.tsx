import { exportSummaryMeeting  } from "@/apis/meeting";
import type {IFilesCommon} from "@/apis/meeting";
import FileItemMeetingMinutes from "./file-item-meeting-minutes";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { useMeeting } from "../../providers/metting-provider";

interface IListFilesMeetingMinutes {
    setFileSelected: React.Dispatch<React.SetStateAction<IFilesCommon | undefined>>
    listFilesCommon: IFilesCommon[]
    onRefech: () => void
}

function ListFilesMeetingMinutes(props: IListFilesMeetingMinutes) {
    const { setFileSelected, listFilesCommon, onRefech } = props

    const {meeting}= useMeeting()

    const exportSummaryMeetingMutation = useMutation({
        mutationFn: exportSummaryMeeting,
        onSuccess: onRefech
    })

    return (
        <div>
            <Button
                className="w-full mb-4"
                onClick={() => {
                    exportSummaryMeetingMutation.mutate(meeting.id)
                }}
                isLoading={exportSummaryMeetingMutation.isPending}
            >
                <Download />
                Xuất biên bản cuộc họp
            </Button>
            {
                listFilesCommon.map(f => (
                    <FileItemMeetingMinutes
                        file={f}
                        key={f.id}
                        setFileSelected={setFileSelected}
                    />
                ))
            }
        </div>
    )
}

export default ListFilesMeetingMinutes