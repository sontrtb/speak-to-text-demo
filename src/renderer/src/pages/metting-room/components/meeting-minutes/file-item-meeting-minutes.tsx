import type { IFilesCommon } from "@/apis/meeting"
import formatBytes from "@/lib/format-bytes"
import { getFileIcon } from "@/lib/file-icon"

interface IFileItemMeetingMinutes {
    setFileSelected: React.Dispatch<React.SetStateAction<IFilesCommon | undefined>>
    file: IFilesCommon
}

function FileItemMeetingMinutes(props: IFileItemMeetingMinutes) {
    const { setFileSelected, file } = props

    return (
        <div
            className="border rounded-md mt-2 flex justify-between items-center cursor-pointer gap-4 p-2 bg-white"
            onClick={() => setFileSelected(file)}
        >
            <img
                src={getFileIcon(file.icon)}
                className="w-8 h-8 shrink-0"
            />

            <div className="flex-1">
                <p className="truncate w-84">{file.fileName}</p>
                <p className="text-xs text-gray-500">
                    {formatBytes(file.fileSize)}
                </p>
            </div>
        </div>
    )
}

export default FileItemMeetingMinutes