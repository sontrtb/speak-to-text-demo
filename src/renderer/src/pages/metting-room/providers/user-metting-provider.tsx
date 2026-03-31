import { ESyncParticipantStateAction, getOnlineUsers, getPersonalMeeting } from "@/apis/meeting";
import type { IUserMeeting } from "@/apis/meeting";
import React, { createContext, useContext, useEffect, useState } from "react";
import { useMeeting } from "./metting-provider";
import { useQuery } from "@tanstack/react-query";
import keyQuery from "@/apis/keyQuery";
import { EActionNoti, useNotificationStore } from "@/stores/use-notification-store";
import { useUserStore } from "@/stores/useUserStore";
import { turnOffMicro, turnOnMicro } from "@/lib/micro";

export interface IMember extends IUserMeeting {
    micOn: boolean;
    cameraOn: boolean;
}

type UserMeetingContextType = {
    members: IMember[];
    isMainMember: boolean;
    refetch: () => void;
    inforMe?: IMember;
};

const UserMeetingContext = createContext<UserMeetingContextType | undefined>(undefined);

export const UserMeetingProvider = ({ children }: { children: React.ReactNode }) => {

    const { meeting } = useMeeting()

    const { user } = useUserStore()

    const [members, setMembers] = useState<IMember[]>([]);

    const isMainMember = members.find(m => m.isChuTri)?.userName === user?.accountInfo.userName
    const inforMe = members.find(m => m.userName === user?.accountInfo.userName)

    const personalMeetingQuery = useQuery({
        queryFn: () => getPersonalMeeting(meeting.id),
        queryKey: [keyQuery.getPersonalMeeting, meeting.id]
    })
    const listPersonalMeeting = personalMeetingQuery.data?.data

    const onlineUsersQuery = useQuery({
        queryFn: () => getOnlineUsers(),
        queryKey: [keyQuery.getOnlineUsers]
    })
    

    const onlineUsersRefetch = () => {
        onlineUsersQuery.refetch()
    }

    useEffect(() => {
        const onlineUsers = [...(onlineUsersQuery.data?.data ?? []), user?.accountInfo.userName]
        let membersInit: IMember[] | undefined
        if (meeting.status === 1) {
            membersInit =
                listPersonalMeeting
                    ?.filter(u => onlineUsers?.includes(u.userName))
                    ?.map(p => ({ ...p, micOn: false, cameraOn: false }))
        } else {
            membersInit = listPersonalMeeting
                ?.map(p => ({ ...p, micOn: false, cameraOn: false }))
        }

        setMembers(membersInit ?? [])
    }, [listPersonalMeeting, onlineUsersQuery.data?.data, meeting.status])

    // Bắt thông báo
    const { subscribe } = useNotificationStore()
    useEffect(() => {
        const unsubscribeControlParticipant = subscribe(EActionNoti.ControlParticipant, (data) => {
            if (data.controlAction === ESyncParticipantStateAction.audio) {
                setMembers((prev) => prev.map((m) => (m.userName === data.username ? { ...m, micOn: !!data.value } : m)));
                if (data.value) {
                    turnOnMicro()
                } else {
                    turnOffMicro()
                }
            }
            if (data.controlAction === ESyncParticipantStateAction.video) {
                setMembers((prev) => prev.map((m) => (m.userName === data.username ? { ...m, cameraOn: !!data.value } : m)));
            }
        })

        const unsubscribeToggleAllMedia = subscribe(EActionNoti.ToggleAllMedia, (data) => {
            if (data.mediaType === ESyncParticipantStateAction.audio) {
                setMembers((prev) => prev.map((m) => ({ ...m, micOn: !!data.value })))
                if (data.value) {
                    turnOnMicro()
                } else {
                    turnOffMicro()
                }
            }
            if (data.mediaType === ESyncParticipantStateAction.video) {
                setMembers((prev) => prev.map((m) => ({ ...m, cameraOn: !!data.value })));
            }
        })

        const unsubscribeSyncParticipantState = subscribe(EActionNoti.SyncParticipantState, (data) => {
            if (data.controlType === ESyncParticipantStateAction.audio) {
                setMembers((prev) => prev.map((m) => (m.userName === data.username ? { ...m, micOn: !!data.value } : m)));
                if (data.value) {
                    turnOnMicro()
                } else {
                    turnOffMicro()
                }

            } else if (data.controlType === ESyncParticipantStateAction.video) {
                setMembers((prev) => prev.map((m) => (m.userName === data.username ? { ...m, cameraOn: !!data.value } : m)));
            }
        })

        // const unsubscribeRaiseHand = subscribe(EActionNoti.RaiseHand, (data) => {
        //    console.log("data", data)
        // })

        const unsubscribeKickParticipant = subscribe(EActionNoti.KickParticipant, (data) => {
            setMembers((prev) => prev.filter(m => m.userName !== data.username))
        })

        return () => {
            unsubscribeControlParticipant()
            unsubscribeToggleAllMedia()
            unsubscribeSyncParticipantState()
            unsubscribeKickParticipant()
            // unsubscribeRaiseHand()
        }
    }, [subscribe])

    return (
        <UserMeetingContext.Provider
            value={{
                members: members,
                isMainMember: isMainMember,
                inforMe: inforMe,
                refetch: onlineUsersRefetch
            }}
        >
            {children}
        </UserMeetingContext.Provider>
    );
};

export const useUserMeeting = () => {
    const context = useContext(UserMeetingContext);
    if (!context) {
        throw new Error("useDate must be used within DateProvider");
    }
    return context;
};