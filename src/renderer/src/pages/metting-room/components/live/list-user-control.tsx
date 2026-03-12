import { Mic, MicOff, Video, VideoOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMutation } from "@tanstack/react-query";
import { controlParticipantState, ESyncParticipantStateAction, toggleAllMedia } from "@/apis/meeting";
import { useMeeting } from "../../providers/metting-provider";
import getInitials from "@/lib/get-initials";
import { useUserMeeting } from "../../providers/user-metting-provider";
import type { IMember } from "../../providers/user-metting-provider";
import { Badge } from "@/components/ui/badge";
import ButtonTool from "../button-tool";
import useUserSelectRoomLayout from "@/stores/use-user-select-room-layout";
import { cn } from "@/lib/utils";

function ListUserControl() {
    const { meeting } = useMeeting()

    const { members, isMainMember } = useUserMeeting()

    const { userSelectRoomLayout, setUserSelectRoomLayout } = useUserSelectRoomLayout()

    const controlParticipantStateMutation = useMutation({
        mutationFn: controlParticipantState
    })

    const toggleControlParticipantState = (member: IMember, action: ESyncParticipantStateAction) => {
        controlParticipantStateMutation.mutate({
            meetingId: meeting.id,
            username: member.userName,
            action: action,
            value: action === ESyncParticipantStateAction.audio ? !member.micOn : !member.cameraOn
        })
    }

    //
    // const kickParticipantMutation = useMutation({
    //     mutationFn: kickParticipant
    // })
    // const removeMember = (member: IMember) => {
    //     kickParticipantMutation.mutate({
    //         meetingId: meeting.id,
    //         username: member.userName
    //     })
    // }

    // 
    const toggleAllMediaMutation = useMutation({
        mutationFn: toggleAllMedia
    })
    // toggleAll
    const anyMicOn = members.some((m) => m.micOn);
    const anyCameraOn = members.some((m) => m.cameraOn);
    const handleToggleAllMedia = (action: ESyncParticipantStateAction) => {
        toggleAllMediaMutation.mutate({
            action: action,
            meetingId: meeting.id,
            value: action === ESyncParticipantStateAction.audio ? !anyMicOn : !anyCameraOn
        })
    }

    return (
        <div className="overflow-y-auto hide-scrollbar h-[calc(60vh-295px)]">
            {
                isMainMember && meeting.status === 1 &&
                <div className="flex gap-2 pb-3 border-b">
                    <Button
                        variant="outline"
                        onClick={() => handleToggleAllMedia(ESyncParticipantStateAction.audio)}
                        className="flex-1"
                    >
                        {anyMicOn ? <><MicOff /> Tắt mic tất cả</> : <><Mic /> Bật mic tất cả</>}
                    </Button>
                    <Button
                        onClick={() => handleToggleAllMedia(ESyncParticipantStateAction.video)}
                        variant="outline"
                        className="flex-1"
                    >
                        {anyCameraOn ? <><VideoOff /> Tắt cam tất cả</> : <><Video /> Bật cam tất cả</>}
                    </Button>
                </div>
            }

            <div className="space-y-1">
                {members.map((member) => (
                    <div
                        key={member.id}
                        className={cn(
                            "flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-muted/50 transition-colors border",
                            userSelectRoomLayout?.userId === member.id ? "bg-blue-50 border-blue-400 border" : "border-transparent"
                        )}
                        onClick={() => setUserSelectRoomLayout({userId: member.id, userName: member.userName})}
                    >
                        <div className="w-10 h-10 bg-linear-to-br from-lime-400 to-green-500 rounded-full flex items-center justify-center text-white font-bold shadow-md">
                            {getInitials(member.fullName ?? member.userName)}
                        </div>

                        <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{member.fullName}</p>
                            {
                                member.isChuTri &&
                                <Badge className="bg-green-500 pr-3">⭐ Chủ trì</Badge>
                            }
                            {
                                member.isThuKy &&
                                <Badge className="bg-orange-500 pr-3">Thư ký</Badge>
                            }
                        </div>

                        {
                            isMainMember && meeting.status === 1 &&
                            <div className="flex items-center gap-1.5 shrink-0">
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
                                {/* <div
                                    onClick={() => removeMember(member)}
                                    className="w-8 h-8 rounded-full flex items-center justify-center bg-gray-800 hover:bg-red-600 transition-colors text-white cursor-pointer"
                                >
                                    <LogOut size={15} />
                                </div> */}
                            </div>
                        }

                    </div>
                ))}

                {members.length === 0 && (
                    <p className="text-center text-sm text-muted-foreground py-8">Không có thành viên nào</p>
                )}
            </div>
        </div>
    );
}

export default ListUserControl;