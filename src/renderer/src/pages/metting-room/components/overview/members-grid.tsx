import { Mic, MicOff, Video, VideoOff } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { controlParticipantState, ESyncParticipantStateAction } from "@/apis/meeting";
import { useMeeting } from "../../providers/metting-provider";
import { useUserMeeting } from "../../providers/user-metting-provider";
import type { IMember } from "../../providers/user-metting-provider";
import { Badge } from "@/components/ui/badge";
import ButtonTool from "../button-tool";

const AVATAR_PLACEHOLDER = "https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/User_icon_2.svg/250px-User_icon_2.svg.png";

const getGridLayout = (n: number): { cols: number; rows: number } => {
    if (n <= 0) return { cols: 1, rows: 1 };
    if (n === 1) return { cols: 1, rows: 1 };

    const containerAspect = 16 / 9;
    const cellAspect = 16 / 9;

    let bestCols = 1, bestRows = n, bestScore = Infinity;

    for (let cols = 1; cols <= n; cols++) {
        const rows = Math.ceil(n / cols);

        const cellW = 1 / cols;
        const cellH = 1 / rows;
        const scaledCellW = cellW;
        const scaledCellH = cellH * containerAspect / cellAspect;

        const emptySlots = rows * cols - n;
        const waste = emptySlots / (rows * cols);

        const ratio = Math.min(scaledCellW, scaledCellH) / Math.max(scaledCellW, scaledCellH);
        const score = waste * 2 - ratio;

        if (score < bestScore) {
            bestScore = score;
            bestCols = cols;
            bestRows = rows;
        }
    }

    return { cols: bestCols, rows: bestRows };
};

function MembersGrid() {
    const { meeting } = useMeeting();
    const { members, isMainMember } = useUserMeeting();

    const { cols, rows } = getGridLayout(members.length);

    const controlParticipantStateMutation = useMutation({
        mutationFn: controlParticipantState,
    });

    const toggleControlParticipantState = (member: IMember, action: ESyncParticipantStateAction) => {
        controlParticipantStateMutation.mutate({
            meetingId: meeting.id,
            username: member.userName,
            action,
            value: action === ESyncParticipantStateAction.audio ? !member.micOn : !member.cameraOn,
        });
    };

    return (
        <div className="overflow-hidden h-[calc(100vh-190px)]">
            <div
                className="grid gap-4 h-full min-h-0"
                style={{
                    gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
                    gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
                }}
            >
                {members.map((member) => (
                    <div
                        key={member.id}
                        className="rounded-xl overflow-hidden min-h-0 min-w-0"
                    >
                        <div
                            className="relative w-full h-full bg-contain bg-center bg-no-repeat bg-gray-200"
                            style={{
                                backgroundImage: member.avatarFileId
                                    ? `url(${import.meta.env.VITE_API_URL}/File/Image/${member.avatarFileId})`
                                    : `url(${AVATAR_PLACEHOLDER})`,
                            }}
                        >
                            <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />

                            <div className="absolute inset-0 flex flex-col justify-between p-2">
                                <div className="flex flex-wrap gap-1">
                                    {member.isChuTri && (
                                        <Badge className="text-xs">Chủ trì</Badge>
                                    )}
                                    {member.isThuKy && (
                                        <Badge className="text-xs">Thư ký</Badge>
                                    )}
                                </div>

                                <div>
                                    <p className="font-medium text-white text-lg truncate drop-shadow-md">
                                        {member.fullName ?? member.userName}
                                    </p>
                                    {isMainMember && meeting.status === 1 && (
                                        <div className="flex items-center gap-1 mt-1.5" onClick={(e) => e.stopPropagation()}>
                                            <ButtonTool
                                                isOn={!member.micOn}
                                                icon={MicOff}
                                                iconOff={Mic}
                                                onClick={() => toggleControlParticipantState(member, ESyncParticipantStateAction.audio)}
                                            />
                                            <ButtonTool
                                                isOn={!member.cameraOn}
                                                icon={VideoOff}
                                                iconOff={Video}
                                                onClick={() => toggleControlParticipantState(member, ESyncParticipantStateAction.video)}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {members.length === 0 && (
                <p className="text-center text-sm text-muted-foreground py-8">Không có thành viên nào</p>
            )}
        </div>
    );
}

export default MembersGrid;