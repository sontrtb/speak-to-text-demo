import { cn } from "@/lib/utils";

interface IButtonTool {
    isOn: boolean;
    icon: React.ElementType;
    iconOff: React.ElementType;
    onClick?: () => void;
    isHidden?: boolean;
}

function ButtonTool(props: IButtonTool) {
    const { isOn, icon: Icon, iconOff: IconOff, onClick, isHidden } = props
    return (
        <div
            onClick={onClick}
            className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center transition-colors text-white cursor-pointer",
                !isOn ? "bg-red-600 hover:bg-red-400" : "bg-gray-800 hover:bg-gray-700",
                isHidden && "hidden"
            )}
        >
            {isOn ? <Icon size={15} /> : <IconOff size={15} />}
        </div>
    );
}

export default ButtonTool