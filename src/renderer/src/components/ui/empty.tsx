import { SaveOff } from "lucide-react";

interface IEmpty {
    text?: string
}

function Empty(props: IEmpty) {
    const {text} = props;
    return (
        <div className="text-gray-400 h-full w-full flex flex-col justify-center items-center">
            <SaveOff size={80}/>
            <p className="mt-4">{text ?? "Không có dữ liệu"}</p>
        </div>
    )
}

export default Empty