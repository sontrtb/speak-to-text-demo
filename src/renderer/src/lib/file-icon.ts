import audioIcon from "@/assets/img/audio.png"
import excelIcon from "@/assets/img/excel.png"
import fileIcon from "@/assets/img/file.png"
import imageIcon from "@/assets/img/image.png"
import multimediaIcon from "@/assets/img/multimedia.png"
import pdfIcon from "@/assets/img/pdf.png"
import wordIcon from "@/assets/img/word.png"

const iconMap: Record<string, string> = {
    "img/audio.png": audioIcon,
    "img/excel.png": excelIcon,
    "img/file.png": fileIcon,
    "img/image.png": imageIcon,
    "img/multimedia.png": multimediaIcon,
    "img/pdf.png": pdfIcon,
    "img/word.png": wordIcon,
}

export function getFileIcon(icon: string): string {
    return iconMap[icon] ?? fileIcon
}
