import type { IUserMeeting } from "@/apis/meeting"
import { Badge } from "@/components/ui/badge";
import getInitials from "@/lib/get-initials";
import { cn } from "@/lib/utils";
import {useDraggable} from '@dnd-kit/react';

interface IMemberDrag {
    member: IUserMeeting
}

function MemberDrag(props: IMemberDrag) {
    const { member } = props;

    const { ref, isDragging } = useDraggable({
        id: member.id,
        data: member
    });

    return (
        <div
            ref={ref}
            className={cn(
                "border flex items-center gap-4 bg-card cursor-grab hover:bg-gray-50 transition-colors rounded-lg px-6 py-4 mb-4",
                isDragging && "opacity-50"
            )}
        >
            <div className="w-12 h-12 bg-linear-to-br from-lime-400 to-green-500 rounded-full flex items-center justify-center text-white font-bold shadow-md">
                {getInitials(member.fullName ?? '')}
            </div>
            <div className="flex-1">
                <h4 className="font-semibold text-gray-900 truncate">{member.fullName}</h4>
                {
                    member.isChuTri &&
                    <Badge className="bg-green-500 pb-1 pr-3">⭐ Chủ trì</Badge>
                }
                {
                    member.isThuKy &&
                    <Badge className="bg-orange-500 pb-1 pr-3">Thư ký</Badge>
                }
            </div>
        </div>
    )
}

export default MemberDrag