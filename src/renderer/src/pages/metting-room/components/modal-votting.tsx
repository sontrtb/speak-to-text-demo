import { EActionNoti, useNotificationStore } from "@/stores/use-notification-store"
import { useEffect, useState } from "react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Clock } from "lucide-react"
import CountdownTimer from "./voting/countdown-timer"
import FileUi from "@/components/file-ui"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { EAnswer, getDetailVote, meetingAnswerVote } from "@/apis/vote";
import type { IMeetingVote } from "@/apis/vote";
import { useMeeting } from "../providers/metting-provider"
import keyQuery from "@/apis/keyQuery"
import { useUserMeeting } from "../providers/user-metting-provider"

function ModalVotting() {
    const { subscribe } = useNotificationStore()

    const { meeting } = useMeeting()

    const { inforMe } = useUserMeeting()

    const [open, setOpen] = useState<{
        isOpen: boolean,
        vote?: IMeetingVote;
    }>({
        isOpen: false,
    })

    const [selectedAnswer, setSelectedAnswer] = useState<EAnswer | undefined>(undefined)

    const queryClient = useQueryClient()
    const onRefetch = () => {
        queryClient.refetchQueries({
            queryKey: [keyQuery.meetingVote, meeting.id]
        })
    }

    const getDetailVoteMutation = useMutation({
        mutationFn: getDetailVote,
        onSuccess: (res) => {
            if (res.data) {
                setOpen({
                    isOpen: true,
                    vote: res.data
                })
                setSelectedAnswer(undefined)
            }

        }
    })

    useEffect(() => {
        const unsubscribeStartVoting = subscribe(EActionNoti.StartVoting, (data) => {
            if (!inforMe?.isParticipateInVoting) return;

            if (data.voteId && data.meetingId === meeting.id) {
                getDetailVoteMutation.mutate(data.voteId)
            }
        })

        const unsubscribeEndVoting = subscribe(EActionNoti.EndVoting, () => {
            if (!inforMe?.isParticipateInVoting) return;
            
            setOpen({
                isOpen: false,
                vote: undefined
            })
            setSelectedAnswer(undefined)
            onRefetch()
        })

        return () => {
            unsubscribeStartVoting()
            unsubscribeEndVoting()
        }
    }, [subscribe])

    const meetingAnswerVoteMutation = useMutation({
        mutationFn: meetingAnswerVote,
        onSuccess: () => {
            setOpen({ isOpen: false })
            setSelectedAnswer(undefined)
        }
    })
    const handleMeetingAnswerVoteMutation = (answer: EAnswer) => {
        if (!open.vote || !inforMe?.userName) return;

        meetingAnswerVoteMutation.mutate({
            voteId: open.vote.id,
            userName: inforMe.userName,
            answer: answer,
        })
    }

    const options = [
        {
            value: EAnswer.approved,
            label: "Tán thành"
        },
        {
            value: EAnswer.not_approved,
            label: "Không tán thành"
        },
        {
            value: EAnswer.voiceless,
            label: "Không biểu quyết"
        },
    ]

    if (!inforMe?.isParticipateInVoting) {
        return null
    }

    return (
        <Dialog open={open.isOpen}>
            <DialogContent showCloseButton={false}>
                <DialogHeader>
                    <DialogTitle>Lấy ý kiến biểu quyết</DialogTitle>
                </DialogHeader>

                <div
                    className=""
                >
                    <p className="text-gray-200 text-sm mb-2">ID: {open.vote?.id}</p>
                    <Badge className="bg-orange-600" >
                        <Clock size={14} />
                        Đang biểu quyết
                    </Badge>

                    <p className="font-semibold mt-2 text-2xl text-text">{open.vote?.name}</p>

                    <p className=" text-text">{open.vote?.notes}</p>

                    <div className="flex items-center justify-between text-gray-200">
                        <p className="text-sm mt-2">Thời gian: {open.vote?.time} phút</p>


                        <Badge className="mt-2">
                            {
                                open.vote?.updateDate &&
                                <CountdownTimer
                                    startDate={open.vote?.updateDate}
                                    durationMinutes={open.vote?.time}
                                />
                            }
                        </Badge>

                    </div>

                    {
                        open.vote?.files && open.vote?.files.length > 0 && <>
                            <p className="text-sm mt-2">Văn bản đính kèm:</p>
                            <div>
                                {
                                    open.vote?.files?.map(file => (
                                        <FileUi
                                            key={file.id}
                                            file={file}
                                        />
                                    ))
                                }
                            </div>
                        </>
                    }

                    <div className="mt-4 flex flex-col gap-2">
                        {
                            options.map(option => (
                                <button
                                    key={option.value}
                                    type="button"
                                    className={`w-full rounded-full border px-6 py-4 flex items-center justify-between text-gray-700 transition-colors ${selectedAnswer === option.value
                                        ? "border-primary bg-white"
                                        : "border-gray-300 bg-white/70 hover:bg-gray-50"
                                        }`}
                                    onClick={() => setSelectedAnswer(option.value)}
                                >
                                    <span>{option.label}</span>
                                    <span
                                        className={`h-5 w-5 rounded-full border flex items-center justify-center ${selectedAnswer === option.value
                                            ? "border-primary"
                                            : "border-gray-400"
                                            }`}
                                    >
                                        {selectedAnswer === option.value && (
                                            <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                                        )}
                                    </span>
                                </button>
                            ))
                        }
                    </div>

                    <div className="mt-4 flex justify-center">
                        <Button
                            className="w-56 rounded-full"
                            disabled={selectedAnswer === undefined || meetingAnswerVoteMutation.isPending}
                            onClick={() => {
                                handleMeetingAnswerVoteMutation(selectedAnswer!)
                            }}
                        >
                            Xác nhận
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default ModalVotting