import DocumentsList from "./documents-list"
import chooseFile from "@/lib/choose-file"
import { Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useMeeting } from "../../providers/metting-provider"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import type { EType, IDocument } from "@/apis/document";
import { uploadDocInMeet } from "@/apis/document"
import keyQuery from "@/apis/keyQuery"

interface IDocumentContent {
    selectDoc: (doc: IDocument) => void,
    type: EType

}

function DocumentContent(props: IDocumentContent) {
    const { selectDoc, type } = props

    const { meeting } = useMeeting()

    const queryClient = useQueryClient()
    const uploadDocInMeetMutation = useMutation({
        mutationFn: uploadDocInMeet,
        onSuccess: () => {
            queryClient.refetchQueries({
                queryKey: [keyQuery.getDocsInMeet, meeting.id, type]
            })
        }
    })

    const uploadFile = () => {
        chooseFile((file) => {
            uploadDocInMeetMutation.mutate({
                files: file,
                refrenceFileId: meeting.refrenceFileId,
                meetingId: meeting.id,
                type: type
            })
        })
    }

    return (
        <div>
            <div className="flex gap-4 mt-2">
                {/* <Button className="flex-1">
                    <Plus />
                    Tạo mới
                </Button> */}
                <Button
                    className="flex-1"
                    // variant="outline"
                    onClick={uploadFile}
                    disabled={meeting.status === 2}
                >
                    <Upload />
                    Upload
                </Button>
            </div>

            <DocumentsList
                type={type}
                selectDoc={selectDoc}
            />
        </div>
    )
}

export default DocumentContent