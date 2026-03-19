import { Mic, MicOff, Video, VideoOff } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { controlParticipantState, ESyncParticipantStateAction } from "@/apis/meeting";
import { useMeeting } from "../../providers/metting-provider";
import { useUserMeeting } from "../../providers/user-metting-provider";
import type { IMember } from "../../providers/user-metting-provider";
import { Badge } from "@/components/ui/badge";
import ButtonTool from "../button-tool";

const AVATAR_PLACEHOLDER = "https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/User_icon_2.svg/250px-User_icon_2.svg.png";

function MembersGrid() {
    const { meeting } = useMeeting();
    const { members, isMainMember } = useUserMeeting();

    const getGridColumns = (count: number) => {
        if (count <= 0) return 1;
        if (count === 1) return 1;
        if (count === 2) return 2;
        if (count === 3) return 3;
        if (count === 4) return 4;
        return 5;
    };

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
        <div className="overflow-y-auto hide-scrollbar h-[calc(100vh-190px)]">
            <div
                className="grid gap-4 h-full"
                style={{
                    gridTemplateColumns: `repeat(${getGridColumns(members.length)}, minmax(0, 1fr))`,
                }}
            >
                {members.map((member) => (
                    <div
                        key={member.id}
                        className={`${members.length === 1 ? "h-full" : "aspect-square"} rounded-xl overflow-hidden hide-scrollbar`}
                    >
                        <div
                            className="relative w-full h-full bg-contain bg-center bg-no-repeat bg-gray-200"
                            style={{
                                backgroundImage: `url(${AVATAR_PLACEHOLDER})`,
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
                                    <p className="font-medium text-white text-sm truncate drop-shadow-md">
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
                                            {/* <ButtonTool
                                                isOn={!member.cameraOn}
                                                icon={VideoOff}
                                                iconOff={Video}
                                                onClick={() => toggleControlParticipantState(member, ESyncParticipantStateAction.video)}
                                            /> */}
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
