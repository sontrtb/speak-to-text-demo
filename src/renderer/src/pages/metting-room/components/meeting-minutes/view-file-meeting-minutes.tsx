import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
// import { FileText } from "lucide-react"
import { useMeeting } from "../../providers/metting-provider"
import { ETypeFilesCommon, saveVoiceToText } from "@/apis/meeting"
import type { IFilesCommon } from "@/apis/meeting";
import { useState } from "react"
import Empty from "@/components/ui/empty"
import { useMutation } from "@tanstack/react-query"
import ViewDocument from "@/components/view-document"
import type { IDocument } from "@/apis/document"

interface IViewFileMeetingMinutes {
    fileSelected?: IFilesCommon
    reload?: () => void
}

function ViewFileMeetingMinutes(props: IViewFileMeetingMinutes) {
    const { fileSelected, reload } = props

    const { meeting } = useMeeting()

    const [voiceToText, setVoiceToText] = useState<string>(fileSelected?.voiceToText ?? "")

    const saveVoiceToTextMutation = useMutation({
        mutationFn: saveVoiceToText,
        onSuccess: reload
    })

    if (!fileSelected) return (
        <Empty text="Chưa có file nào được chọn" />
    )

    if (fileSelected.type === ETypeFilesCommon.AUDIO) {
        return (
            <div>
                <audio controls className="w-full mb-8">
                    <source src={`${import.meta.env.VITE_API_URL}/File/StreamVideo/${fileSelected.id}?t=${Date.now()}`} type="audio/ogg" />
                    Your browser does not support the audio element.
                </audio>
                <Textarea
                    className={meeting.status === 1 ? "h-[calc(100vh-447px)]" : "h-[calc(100vh-500px)]"}
                    value={voiceToText}
                    onChange={e => setVoiceToText(e.target.value)}
                />

                <Button
                    className="mt-4 float-right"
                    isLoading={saveVoiceToTextMutation.isPending}
                    onClick={() => {
                        saveVoiceToTextMutation.mutate({ ...fileSelected, voiceToText: voiceToText })
                    }}
                >
                    Lưu thông tin
                </Button>
            </div>
        )
    }

    if (fileSelected.type === ETypeFilesCommon.VIDEO) {
        return (
            <div>
                <video
                    width="100%"
                    controls
                    className="rounded-lg"
                >
                    <source src={`${import.meta.env.VITE_API_URL}/File/StreamVideo/${fileSelected.id}?t=${Date.now()}`} type="video/mp4" />
                    Trình duyệt của bạn không hỗ trợ video.
                </video>
            </div>
        )
    }

    return (
        <div>
            <div className="h-[calc(100vh-150px)]">
                <ViewDocument
                    data={fileSelected as IDocument}
                />
            </div>

            {/* <p className="font-semibold my-4 text-sm">Mẫu biên bản</p>

            <div className="p-3 border rounded-lg flex gap-2 items-center">
                <FileText size={18} className="text-muted-foreground" />
                <p className="text-sm">Biên bản họp chuẩn</p>
            </div>

            <div className="p-3 border rounded-lg flex gap-2 items-center mt-2">
                <FileText size={18} className="text-muted-foreground" />
                <p className="text-sm">Biên bản họp đơn giản</p>
            </div>

            <div className="p-3 border rounded-lg flex gap-2 items-center mt-2">
                <FileText size={18} className="text-muted-foreground" />
                <p className="text-sm">Biên bản họp chi tiết</p>
            </div> */}
        </div>
    )
}

export default ViewFileMeetingMinutes