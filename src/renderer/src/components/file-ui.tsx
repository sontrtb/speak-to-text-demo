import type { IFile } from "@/apis/file"
import formatBytes from "@/lib/format-bytes"
import { getFileIcon } from "@/lib/file-icon"
import { Button } from "./ui/button"
import { CircleX, Eye } from "lucide-react"
import {
    Dialog,
    DialogClose,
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

                <DialogContent className="max-w-[95vw]! w-[95vw] h-[95vh] relative" showCloseButton={false}>
                    <DialogClose asChild>
                        <button
                            type="button"
                            className="bg-white rounded-full cursor-pointer absolute z-50 right-1 top-1"
                        >
                            <CircleX />
                        </button>
                    </DialogClose>

                    <ViewDocument data={file as IDocument} />
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default FileUi