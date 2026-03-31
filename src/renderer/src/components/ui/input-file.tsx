import { errorToast } from "@/lib/toast";
import { getFileIcon } from "@/lib/file-icon";
import React, { useEffect } from "react";
import { FileInput, LoaderCircle, Trash } from "lucide-react";
import { Input } from "./input";
import { useMutation } from "@tanstack/react-query";
import { uploadFile } from "@/apis/file";
import type { IFile } from "@/apis/file";
import formatBytes from "@/lib/format-bytes";
import { Button } from "./button";

interface IInputFile {
    typeFile?: string[];
    defaultValue?: IFile[];
    placeholder?: string;
    onChange?: (file: IFile[]) => void;
    disabled?: boolean;
    isPreview?: boolean
}

function InputFile({
    defaultValue,
    placeholder,
    onChange,
    disabled,
    typeFile = ["pdf", "doc", "docx", "xls", "xlsx", "png", "jpg"],
    isPreview = true
}: IInputFile) {
    const [files, setFiles] = React.useState(defaultValue ?? []);
    const inputRef = React.useRef<HTMLInputElement>(null);

    const handleClick = () => {
        if (uploadDocInMeetMutation.isPending) return;

        inputRef.current?.click();
    };

    const uploadDocInMeetMutation = useMutation({
        mutationFn: uploadFile,
        onSuccess: (res) => {
            if (res.data?.[0]) {
                setFiles(pre => [...pre, res.data![0]])
            }
        }
    })

    useEffect(() => {
        onChange?.(files)
    }, [onChange, files])

    const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];

        if (!typeFile.some((type) => file?.name.includes(type))) {
            errorToast("Định dạng file không hợp lệ");
            return;
        }
        if (file) {
            uploadDocInMeetMutation.mutate({
                files: file,
            })
        }
    };

    return (
        <div>
            <div className="max-h-60 overflow-scroll hide-scrollbar mb-2">
                {
                    isPreview && files.map((file) => (
                        <div key={file.id} className="flex gap-4 p-2 items-center border rounded-md mb-2 bg-white/20">
                            <img
                                src={getFileIcon(file.icon)}
                                className="w-8 h-8 shrink-0"
                            />

                            <div className="flex-1 min-w-0">
                                <p className="truncate text-text">{file.fileName}</p>
                                <p className="text-xs text-gray-300">
                                    {formatBytes(file.fileSize)}
                                </p>
                            </div>

                            {
                                !disabled &&
                                <div className="shrink-0">
                                    <Button variant="outline" onClick={() => {
                                        setFiles(pre => pre.filter(f => f.id !== file.id))
                                    }}>
                                        <Trash className="text-red-400" />
                                    </Button>
                                </div>
                            }

                        </div>
                    ))
                }
            </div>

            {
                !disabled &&
                <div
                    onClick={handleClick}
                    className="bg-gray-50 flex-1 p-5 items-center justify-center text-center border border-dashed flex rounded-md cursor-pointer"
                >
                    {
                        uploadDocInMeetMutation.isPending ?
                            <LoaderCircle color="gray" size={28} className="animate-spin" /> :
                            <FileInput color="gray" size={28} />
                    }
                    <p className="ml-4 text-xs text-left">
                        {placeholder ?? "Chọn File tải lên..."}
                        <br />

                        <p className="text-xs">
                            {`Định dạng: ${typeFile.join(", ")}`}
                        </p>
                    </p>
                </div>
            }

            <Input
                disabled={disabled}
                ref={inputRef}
                type="file"
                className="hidden"
                onChange={handleUpload}
            />
        </div>
    );
}

export default InputFile