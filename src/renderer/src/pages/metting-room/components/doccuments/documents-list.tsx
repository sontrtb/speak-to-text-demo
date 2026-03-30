import formatBytes from "@/lib/format-bytes"
import moment from "moment"
import { getDocsInMeet } from "@/apis/document"
import type { IDocument } from "@/apis/document";
import { useQuery } from "@tanstack/react-query"
import keyQuery from "@/apis/keyQuery"
import { ArrowDownToLine, Eye, FileText } from "lucide-react"
import { useMeeting } from "../../providers/metting-provider"
import { CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import downloadFile from "@/lib/download-file"
import Empty from "@/components/ui/empty";

interface IDocumentsList {
    type: number
    selectDoc: (doc: IDocument) => void
}

function DocumentsList(props: IDocumentsList) {
    const { type, selectDoc } = props

    const { meeting } = useMeeting()

    const getDocsInMeetQuery = useQuery({
        queryFn: () => getDocsInMeet(meeting.id),
        queryKey: [keyQuery.getDocsInMeet, meeting.id, type]
    })

    return (
        <CardContent>
            <div className="h-[calc(100vh-180px)] overflow-scroll hide-scrollbar">
                {
                    getDocsInMeetQuery.data?.data?.map((doc) => (
                        <div key={doc.fileName} className="p-4 mt-4 flex rounded-sm bg-primary-foreground justify-between">
                            <div className="flex gap-2">
                                <FileText className="text-primary" size={32} />
                                <div className="flex-1">
                                    <p className="font-semibold text-sm line-clamp-2">{doc.fileName}</p>
                                    <p className="text-xs mb-1">{formatBytes(doc.fileSize)}</p>
                                    <p className="text-xs">{moment(doc.createDate).format("DD/MM/YYYY HH:mm")}</p>
                                </div>
                            </div>

                            <div className="flex gap-0">
                                <Button
                                    variant="ghost"
                                    onClick={() => selectDoc(doc)}
                                >
                                    <Eye />
                                </Button>
                                <Button
                                    variant="ghost"
                                    onClick={() => downloadFile(doc.id, doc.fileName)}
                                >
                                    <ArrowDownToLine />
                                </Button>
                            </div>

                        </div>
                    ))
                }

                {
                    !getDocsInMeetQuery.data?.data || getDocsInMeetQuery.data?.data.length === 0 &&
                    <div className="mt-20">
                        <Empty
                            text="Không có tài liệu nào"
                        />
                    </div>
                }
            </div>
        </CardContent>
    )
}

export default DocumentsList