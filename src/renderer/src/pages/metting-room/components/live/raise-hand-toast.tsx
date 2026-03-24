import type { INotificationData } from "@/stores/use-notification-store";
import { Hand } from "lucide-react";

function RaiseHandToast({ data }: { data: INotificationData }) {
    return (
        <div className="flex gap-2 items-center">
            <Hand className="text-yellow-600"/>
            <span className="text-gray-900">{data.message}</span>
        </div>
    );
}

export default RaiseHandToast