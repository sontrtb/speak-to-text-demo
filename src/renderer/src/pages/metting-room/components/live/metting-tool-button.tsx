import { cn } from "@/lib/utils";
import type { LucideProps } from "lucide-react";

interface IButtonTool {
    isOn: boolean;
    icon: React.ForwardRefExoticComponent<Omit<LucideProps, "ref"> & React.RefAttributes<SVGSVGElement>>;
    iconOff: React.ForwardRefExoticComponent<Omit<LucideProps, "ref"> & React.RefAttributes<SVGSVGElement>>;
    onClick: () => void;
    isHidden: boolean;
}

interface IButtonToolMini {
    icon: React.ForwardRefExoticComponent<Omit<LucideProps, "ref"> & React.RefAttributes<SVGSVGElement>>;
    onClick: () => void;
}

function ButtonTool(props: IButtonTool) {
    const { isOn, icon: Icon, iconOff: IconOff, onClick, isHidden } = props

    return (
        <div
            onClick={onClick}
            className={
                cn(
                    "w-12 h-12 rounded-full flex items-center justify-center transition-colors text-white cursor-pointer",
                    isOn
                        ? "bg-red-600 hover:bg-red-700"
                        : "bg-white/30 hover:bg-gray-700",
                    isHidden && "hidden"
                )
            }>
            {isOn ? <Icon /> : <IconOff />}
        </div>
    )
}

function ButtonToolMini(props: IButtonToolMini) {
    const { icon: Icon, onClick } = props

    return (
        <div
            onClick={onClick}
            className={
                cn(
                    "w-12 h-12 rounded-full flex items-center justify-center transition-colors text-white",
                )
            }>
            <Icon size={18}/>
        </div>
    )
}


export { ButtonTool , ButtonToolMini };