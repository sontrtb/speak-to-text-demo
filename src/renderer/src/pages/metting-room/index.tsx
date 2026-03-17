import bgMeetingRoom from "@/assets/img/bg_meeting-room.png"
import Documents from "./components/doccuments"
import Voting from "./components/voting"
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { detailMeeting } from "@/apis/meeting";
import Whiteboard from "./components/whiteboard";
import Discussion from "./components/discussion";
import MeetingMinutes from "./components/meeting-minutes";
// import VideoConference from "./components/video-conference";
import IotControl from "./components/iot-control";
import { MeetingProvider } from "./providers/metting-provider";
import keyQuery from "@/apis/keyQuery";
import { useEffect, useState } from "react";
import { UserMeetingProvider } from "./providers/user-metting-provider";
import Overview from "./components/overview";
import Empty from "@/components/ui/empty";
import { Button } from "@/components/ui/button";
import ModalVotting from "./components/modal-votting";
import { EActionNoti, useNotificationStore } from "@/stores/useNotificationStore";
import { inforToast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import {
    LayoutDashboard,
    FileText,
    Vote,
    Palette,
    MessageCircleMore,
    ClipboardList,
    // RadioTower,
} from "lucide-react";
import type { IJitsiMeetExternalApi } from "@jitsi/react-sdk/lib/types";
import MeetingToolBar from "./components/live/meeting-tool-bar";
import ChatAI from "./components/chat-ai";
import MeetingCaption from "./components/live/meeting-caption";

function MettingRoom() {
    const { id } = useParams() as { id: string };

    const [jitsiApi, setJitsiApi] = useState<IJitsiMeetExternalApi | null>(null);

    const [tabSelected, setTabSelected] = useState("overview")

    const detailMeetingQuery = useQuery({
        queryFn: () => detailMeeting(id),
        queryKey: [keyQuery.detailMeeting, id]
    })
    const meeting = detailMeetingQuery.data?.data

    // start meeting
    const { subscribe } = useNotificationStore()
    useEffect(() => {
        const unsubscribeStartMeeting = subscribe(EActionNoti.StartMeeting, (data) => {
            inforToast(data.message)
            detailMeetingQuery.refetch()
        })

        return () => {
            unsubscribeStartMeeting()
        }
    }, [subscribe])

    const natigate = useNavigate()
    const backToHome = () => {
        natigate("/dashboard")
    }

    if (detailMeetingQuery.isLoading) {
        return <div className="p-4">Đang tải...</div>
    }

    if (!meeting) {
        return (
            <div className="mt-50 flex flex-col items-center gap-10">
                <Empty text="Cuộc họp không tồn tại" />

                <Button
                    onClick={backToHome}
                >
                    Quay lại trang chủ
                </Button>
            </div>
        )
    }

    const tabs = [
        {
            key: "overview",
            label: "Thông tin",
            icon: LayoutDashboard
        },
        {
            key: "documents",
            label: "Tài liệu",
            icon: FileText
        },
        {
            key: "voting",
            label: "Biểu quyết",
            icon: Vote
        },
        {
            key: "whiteboard",
            label: "Bảng trắng",
            icon: Palette
        },
        {
            key: "discussion",
            label: "Trao đổi",
            icon: MessageCircleMore
        },
        ...(meeting.status === 2 ? [{
            key: "meeting-minutes",
            label: "Biên bản họp",
            icon: ClipboardList
        }] : []),
        // {
        //     key: "video-conference",
        //     label: "Cầu truyền hình",
        //     icon: RadioTower
        // },
        // ...(meeting.status === 1 ? [{
        //     key: "live",
        //     label: "Trực tiếp",
        //     icon: Tv
        // }] : []),
    ]

    return (
        <MeetingProvider meeting={meeting}>
            <UserMeetingProvider>
                <div
                    className="relative flex flex-col min-h-screen bg-center bg-no-repeat"
                    style={{
                        backgroundImage: `url(${bgMeetingRoom})`,
                        backgroundSize: "100% 100%",
                    }}
                >
                    <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" />

                    <div className="relative z-10 flex flex-1">
                        {/* Sidebar */}
                        <div className="my-auto">
                            <Card className="flex flex-col justify-center gap-3 mx-4 bg-card p-2 rounded-full">
                                {tabs.map((tab) => {
                                    const Icon = tab.icon
                                    const isActive = tabSelected === tab.key

                                    return (
                                        <button
                                            key={tab.key}
                                            onClick={() => setTabSelected(tab.key)}
                                            className={cn(
                                                "w-11 h-11 rounded-full flex items-center justify-center transition-all duration-150 text-xs font-medium",
                                                isActive
                                                    ? "bg-primary text-primary-foreground"
                                                    : ""
                                            )}
                                        >
                                            <Icon className="w-5 h-5" />
                                        </button>
                                    )
                                })}
                            </Card>
                        </div>

                        <div className="flex-1 h-[calc(100vh-110px)] my-4 mr-4">
                            <Card className="h-full overflow-scroll hide-scrollbar p-0">
                                <div className="w-full h-full">
                                    <div
                                        className={cn(
                                            tabSelected === "overview" ? "" : "hidden"
                                        )}
                                    >
                                        <Overview
                                            setTabSelected={setTabSelected}
                                            setJitsiApi={setJitsiApi}
                                        />
                                    </div>

                                    <div
                                        className={cn(
                                            tabSelected === "documents" ? "" : "hidden"
                                        )}
                                    >
                                        <Documents />
                                    </div>

                                    <div
                                        className={cn(
                                            tabSelected === "voting" ? "" : "hidden"
                                        )}
                                    >
                                        <Voting />
                                    </div>

                                    <div
                                        className={cn(
                                            tabSelected === "whiteboard" ? "" : "hidden"
                                        )}
                                    >
                                        <Whiteboard />
                                    </div>

                                    <div
                                        className={cn(
                                            tabSelected === "discussion" ? "" : "hidden"
                                        )}
                                    >
                                        <Discussion />
                                    </div>

                                    {meeting.status === 2 && (
                                        <div
                                            className={cn(
                                                tabSelected === "meeting-minutes" ? "" : "hidden"
                                            )}
                                        >
                                            <MeetingMinutes />
                                        </div>
                                    )}

                                    {/* <div
                                        className={cn(
                                            tabSelected === "video-conference" ? "" : "hidden"
                                        )}
                                    >
                                        <VideoConference />
                                    </div> */}
                                </div>
                            </Card>

                            <MeetingCaption />
                            <MeetingToolBar
                                jitsiApi={jitsiApi}
                            />
                        </div>

                    </div>
                    <IotControl />
                </div>

                <ModalVotting />

                <ChatAI />
            </UserMeetingProvider>
        </MeetingProvider>
    )
}

export default MettingRoom