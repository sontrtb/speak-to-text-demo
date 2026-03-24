import { AudioLines, Hand, Mic, MicOff, Phone, ScreenShare, UsersRound, Video, VideoOff, CircleArrowLeft, Disc, PhoneCall } from "lucide-react"
import { ButtonToolMini, ButtonTool } from "./metting-tool-button"
import type { IJitsiMeetExternalApi } from "@jitsi/react-sdk/lib/types"
import { useEffect, useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { broadcastTranscription, endMeeting, ESyncParticipantStateAction, raiseHand, startMeeting, startRecording, stopRecording, syncParticipantState } from "@/apis/meeting"
import { useMeeting } from "../../providers/metting-provider"
import { useNavigate } from "react-router-dom"
import { cn } from "@/lib/utils"
import { useUserStore } from "@/stores/useUserStore"
import { EActionNoti, useNotificationStore } from "@/stores/use-notification-store"
import { toast } from "react-toastify"
import RaiseHandToast from "./raise-hand-toast"
import ModalListUser from "./modal-list-user"
import { inforToast } from "@/lib/toast"
import { useUserMeeting } from "../../providers/user-metting-provider"
import useVadSpeakTranslate from "@/hooks/use-vad-speak-translate"
import { Button } from "@/components/ui/button"
import keyQuery from "@/apis/keyQuery";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { turnOffMicro } from "@/lib/micro"

interface MeetingToolBarProps {
    jitsiApi: IJitsiMeetExternalApi | null
}

function MeetingToolBar(props: MeetingToolBarProps) {
    const { jitsiApi } = props

    const { meeting } = useMeeting()

    const { user } = useUserStore()

    const { members, isMainMember } = useUserMeeting()

    // speakk to text
    const { start, pause, text } = useVadSpeakTranslate({ defaultStart: false })

    const broadcastTranscriptionMutation = useMutation({
        mutationFn: broadcastTranscription
    })
    useEffect(() => {
        broadcastTranscriptionMutation.mutate({
            meetingId: meeting.id,
            username: user!.accountInfo.userName!,
            text: text,
            isFinal: true
        })
    }, [text])
    // END speak to text

    const memberMediaStatus = members.find(m => m.userName === user?.accountInfo.userName)

    const natvigate = useNavigate()

    const [isScreenSharing, setIsScreenSharing] = useState(false)
    const [isRecord, setIsRecord] = useState(false)
    const [isCaption, setIsCaption] = useState(false)

    const [openModalListUser, setOpenModalListUser] = useState(false)

    const [openConfirmEnd, setOpenConfirmEnd] = useState(false)

    const backToHome = () => {
        turnOffMicro()
        natvigate("/dashboard")
    }

    //
    const syncParticipantStateMutation = useMutation({
        mutationFn: syncParticipantState,
    })
    const toggleStateApi = (action: ESyncParticipantStateAction, value: boolean) => {
        syncParticipantStateMutation.mutate({
            meetingId: meeting.id,
            username: user?.accountInfo.userName ?? "",
            action: action,
            value: value
        })
    }

    const toggleMic = () => {
        toggleStateApi(ESyncParticipantStateAction.audio, !memberMediaStatus?.micOn)
    }

    const toggleScreenShare = () => {
        jitsiApi?.executeCommand('toggleShareScreen')
        setIsScreenSharing(!isScreenSharing)
    }

    const toggleCamera = () => {
        toggleStateApi(ESyncParticipantStateAction.video, !memberMediaStatus?.cameraOn)
    }

    const toggleCaption = () => {
        if (isCaption) {
            pause()
        } else {
            start()
        }
        setIsCaption(pre => !pre)
    }

    const endMeetingMutation = useMutation({
        mutationFn: endMeeting,
        onSuccess: () => {
            turnOffMicro()
            natvigate("/dashboard")
        }
    })
    const endMeet = () => {
        endMeetingMutation.mutate(meeting.id)
    }

    // Raise Hand
    const raiseHandMutation = useMutation({
        mutationFn: raiseHand
    })
    const onRaiseHand = () => {
        raiseHandMutation.mutate({
            meetingId: meeting.id,
            username: user!.accountInfo.userName ?? ""
        })
    }

    //
    const startRecordingMutation = useMutation({
        mutationFn: startRecording
    })
    const stopRecordingMutation = useMutation({
        mutationFn: stopRecording
    })
    const toggleStartRecording = () => {
        if (isRecord) {
            jitsiApi?.executeCommand('stopRecording', 'file');
            stopRecordingMutation.mutate(meeting.id)
        } else {
            jitsiApi?.executeCommand('startRecording', {
                mode: 'file',
                shouldShare: false,
                transcription: false,
                extraMetadata: {
                    title: `${meeting.id}+ServerURL:${import.meta.env.VITE_API_URL.replace('/api', '')}`,
                },
            });
            startRecordingMutation.mutate(meeting.id)
        }
    }

    const tools = [
        {
            isOn: !!memberMediaStatus?.micOn,
            icon: Mic,
            iconOff: MicOff,
            onClick: toggleMic,
            isHidden: false
        },
        {
            isOn: !!memberMediaStatus?.cameraOn,
            icon: Video,
            iconOff: VideoOff,
            onClick: toggleCamera,
            isHidden: false
        },
        {
            isOn: false,
            icon: ScreenShare,
            iconOff: ScreenShare,
            onClick: toggleScreenShare,
            isHidden: false
        },
        {
            isOn: false,
            icon: Hand,
            iconOff: Hand,
            onClick: onRaiseHand,
            isHidden: false
        },
        {
            isOn: isRecord,
            icon: Disc,
            iconOff: Disc,
            onClick: toggleStartRecording,
            isHidden: !isMainMember
        },
        {
            isOn: isCaption,
            icon: AudioLines,
            iconOff: AudioLines,
            onClick: toggleCaption,
            isHidden: !isMainMember
        },
        {
            isOn: true,
            icon: Phone,
            iconOff: Phone,
            onClick: () => setOpenConfirmEnd(true),
            isHidden: !isMainMember
        }
    ]

    const actions = [
        // {
        //     icon: Clipboard,
        //     onClick: () => { }
        // },
        {
            icon: UsersRound,
            isHidden: !isMainMember,
            onClick: () => setOpenModalListUser(true)
        }
    ]

    // handle notification
    const { subscribe } = useNotificationStore()

    useEffect(() => {
        const unsubscribeRaiseHand = subscribe(EActionNoti.RaiseHand, (data) => {
            toast(() => <RaiseHandToast data={data} />, {
                autoClose: 2000,
                closeButton: false,
                position: "top-center",
                hideProgressBar: true
            })
        })

        const unsubscribeStartRecord = subscribe(EActionNoti.StartRecord, (data) => {
            inforToast(data.message)
            setIsRecord(true)
        })

        const unsubscribeEndRecord = subscribe(EActionNoti.EndRecord, (data) => {
            inforToast(data.message)
            setIsRecord(false)
        })

        const unsubscribeExitTheMeeting = subscribe(EActionNoti.ExitTheMeeting, () => {
            inforToast("Cuộc họp đã kết thúc")
            backToHome()
        })

        const unsubscribeKickParticipant = subscribe(EActionNoti.KickParticipant, (data) => {
            console.log("unsubscribeKickParticipant", data.username, user?.accountInfo.userName)
            if (data.username === user?.accountInfo.userName) {
                inforToast(data.message)
                backToHome()
            }

        })

        return () => {
            unsubscribeRaiseHand()
            unsubscribeStartRecord()
            unsubscribeEndRecord()
            unsubscribeKickParticipant()
            unsubscribeExitTheMeeting()
        }
    }, [subscribe])

    useEffect(() => {
        if (!jitsiApi) return;

        const syncMedia = async () => {
            const audioMuted = await jitsiApi.isAudioMuted();
            const videoMuted = await jitsiApi.isVideoMuted();

            // mic
            if (memberMediaStatus?.micOn !== undefined) {
                const shouldMute = !memberMediaStatus.micOn;
                if (audioMuted !== shouldMute) {
                    jitsiApi.executeCommand("toggleAudio");
                }
            }

            // camera
            if (memberMediaStatus?.cameraOn !== undefined) {
                const shouldMute = !memberMediaStatus.cameraOn;
                if (videoMuted !== shouldMute) {
                    jitsiApi.executeCommand("toggleVideo");
                }
            }
        };

        syncMedia();

    }, [jitsiApi, memberMediaStatus?.micOn, memberMediaStatus?.cameraOn]);

    const queryClient = useQueryClient()
    const startMeetingMutation = useMutation({
        mutationFn: startMeeting,
        onSuccess: () => {
            queryClient.refetchQueries({
                queryKey: [keyQuery.detailMeeting, meeting.id]
            })
        }
    })

    const startMeet = () => {
        startMeetingMutation.mutate(meeting.id)
    }

    return (
        <div
            className="flex items-center w-full mt-4 h-16 bg-card px-4 rounded-full backdrop-blur-lg"
        >
            {/* Left */}
            <div className="flex-1 flex items-center gap-2">
                <button className="cursor-pointer" onClick={backToHome}>
                    <CircleArrowLeft className="text-white" />
                </button>
                <p className="text-sm font-semibold text-white">Cuộc họp: {meeting.name}</p>
            </div>

            {/* Center */}
            {
                (meeting.status === 0) ?
                    <Button
                        onClick={startMeet}
                        className="bg-green-600"
                        size="lg"
                        disabled={!isMainMember}
                    >
                        <PhoneCall />
                        Bắt đầu cuộc họp
                    </Button>
                    : (meeting.status === 1 ? <div className={cn("flex justify-center gap-4")}>
                        {tools.map((tool, index) => (
                            <ButtonTool key={index} {...tool} />
                        ))}
                    </div> : <p className="font-semibold text-text">Cuộc họp đã kết thúc</p>)
            }


            {/* Right */}
            <div className="flex-1 flex justify-end">
                <div className="flex gap-0">
                    {actions.filter(a => !a.isHidden).map((action, index) => (
                        <ButtonToolMini key={index} icon={action.icon} onClick={action.onClick} />
                    ))}
                </div>
            </div>

            <ModalListUser open={openModalListUser} setOpen={setOpenModalListUser} />

            <AlertDialog open={openConfirmEnd} onOpenChange={setOpenConfirmEnd}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Bạn có chắc chắn kết thúc cuộc họp?</AlertDialogTitle>
                        <AlertDialogDescription className="text-gray-500">
                            Cuộc họp sẽ kết thúc khi nhấn "Xác nhận".
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Huỷ</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={() => {
                                setOpenConfirmEnd(false)
                                endMeet()
                            }}
                        >
                            Xác nhận
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}

export default MeetingToolBar