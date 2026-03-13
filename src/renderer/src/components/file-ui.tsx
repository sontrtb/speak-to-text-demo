import type { IFile } from "@/apis/file"
import formatBytes from "@/lib/format-bytes"
import { getFileIcon } from "@/lib/file-icon"
import { Button } from "./ui/button"
import { Eye } from "lucide-react"
import {
    Dialog,
    DialogContent,
    DialogTrigger,
} from "@/components/ui/dialog"
import ViewDocument from "./view-document"
import type { IDocument } from "@/apis/document"

function FileUi({ file }: { file: IFile }) {
    return (
        <div className="border rounded-md mt-2 flex justify-between items-center">
            <div className="flex gap-4 p-2 items-center">
                <img
                    src={getFileIcon(file.icon)}
                    className="w-8 h-8 shrink-0"
                />

                <div className="flex-1 min-w-0">
                    <p className="truncate">{file.fileName}</p>
                    <p className="text-xs text-gray-500">
                        {formatBytes(file.fileSize)}
                    </p>
                </div>
            </div>

            <Dialog>
                <DialogTrigger asChild>
                    <Button variant="ghost" type="button">
                        <Eye />
                    </Button>
                </DialogTrigger>

                <DialogContent className="max-w-[90vw]! w-[90vw] h-[90vh]">
                    <ViewDocument data={file as IDocument} />
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default FileUi