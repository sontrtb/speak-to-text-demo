import ListFilesMeetingMinutes from "./list-files-meeting-minutes"
import { useState } from "react"
import type { IFilesCommon } from "@/apis/meeting"
import ViewFileMeetingMinutes from "./view-file-meeting-minutes"
import { useQuery } from "@tanstack/react-query"
import keyQuery from "@/apis/keyQuery"
import { getListFilesCommon } from "@/apis/meeting"
import { useMeeting } from "../../providers/metting-provider"

function MeetingMinutes() {
    const { meeting } = useMeeting()

    const [fileSelected, setFileSelected] = useState<IFilesCommon>()

    const getListFilesCommonQuery = useQuery({
        queryKey: [keyQuery.getListFilesCommon],
        queryFn: () => getListFilesCommon(meeting.id)
    })

    return (
        <div className="grid grid-cols-3 gap-4 m-4">

            <div className="col-span-2">
                <ViewFileMeetingMinutes
                    fileSelected={fileSelected}
                    key={fileSelected?.id}
                    reload={getListFilesCommonQuery.refetch}
                />
            </div>

            <div>
                <ListFilesMeetingMinutes
                    onRefech={getListFilesCommonQuery.refetch}
                    setFileSelected={setFileSelected}
                    listFilesCommon={getListFilesCommonQuery.data?.data ?? []}
                />
            </div>
        </div>
    )
}

export default MeetingMinutes