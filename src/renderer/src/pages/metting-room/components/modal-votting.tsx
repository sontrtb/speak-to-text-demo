import { EActionNoti, useNotificationStore } from "@/stores/useNotificationStore"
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
import { useUserStore } from "@/stores/useUserStore"

function ModalVotting() {
    const { subscribe } = useNotificationStore()

    const { meeting } = useMeeting()

    const { user } = useUserStore()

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
            if (data.voteId) {
                getDetailVoteMutation.mutate(data.voteId)
            }
        })

        const unsubscribeEndVoting = subscribe(EActionNoti.EndVoting, () => {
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
        if (!open.vote || !user?.accountInfo.userName) return;

        meetingAnswerVoteMutation.mutate({
            voteId: open.vote.id,
            userName: user.accountInfo.userName,
            answer: answer,
        })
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
                    <p className="text-gray-500 text-sm mb-2">ID: {open.vote?.id}</p>
                    <Badge className="bg-orange-600" >
                        <Clock size={14} />
                        Đang biểu quyết
                    </Badge>

                    <p className="font-semibold mt-2 text-2xl">{open.vote?.name}</p>

                    <p>{open.vote?.notes}</p>

                    <div className="flex items-center justify-between text-gray-600">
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
                        <button
                            type="button"
                            className={`w-full rounded-full border px-6 py-4 flex items-center justify-between text-gray-700 transition-colors ${
                                selectedAnswer === EAnswer.approved
                                    ? "border-primary bg-primary/10"
                                    : "border-gray-300 bg-white hover:bg-gray-50"
                            }`}
                            onClick={() => setSelectedAnswer(EAnswer.approved)}
                        >
                            <span>Tán thành</span>
                            <span
                                className={`h-5 w-5 rounded-full border flex items-center justify-center ${
                                    selectedAnswer === EAnswer.approved
                                        ? "border-primary"
                                        : "border-gray-400"
                                }`}
                            >
                                {selectedAnswer === EAnswer.approved && (
                                    <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                                )}
                            </span>
                        </button>

                        <button
                            type="button"
                            className={`w-full rounded-full border px-6 py-4 flex items-center justify-between text-gray-700 transition-colors ${
                                selectedAnswer === EAnswer.not_approved
                                    ? "border-blue-500 bg-blue-50"
                                    : "border-gray-300 bg-white hover:bg-gray-50"
                            }`}
                            onClick={() => setSelectedAnswer(EAnswer.not_approved)}
                        >
                            <span>Không tán thành</span>
                            <span
                                className={`h-5 w-5 rounded-full border flex items-center justify-center ${
                                    selectedAnswer === EAnswer.not_approved
                                        ? "border-blue-500"
                                        : "border-gray-400"
                                }`}
                            >
                                {selectedAnswer === EAnswer.not_approved && (
                                    <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                                )}
                            </span>
                        </button>

                        <button
                            type="button"
                            className={`w-full rounded-full border px-6 py-4 flex items-center justify-between text-gray-700 transition-colors ${
                                selectedAnswer === EAnswer.voiceless
                                    ? "border-blue-500 bg-blue-50"
                                    : "border-gray-300 bg-white hover:bg-gray-50"
                            }`}
                            onClick={() => setSelectedAnswer(EAnswer.voiceless)}
                        >
                            <span>Không biểu quyết</span>
                            <span
                                className={`h-5 w-5 rounded-full border flex items-center justify-center ${
                                    selectedAnswer === EAnswer.voiceless
                                        ? "border-blue-500"
                                        : "border-gray-400"
                                }`}
                            >
                                {selectedAnswer === EAnswer.voiceless && (
                                    <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                                )}
                            </span>
                        </button>
                    </div>

                    <div className="mt-4 flex justify-center">
                        <Button
                            className="w-56 rounded-full"
                            disabled={!selectedAnswer || meetingAnswerVoteMutation.isPending}
                            onClick={() => {
                                if (!selectedAnswer) return;
                                handleMeetingAnswerVoteMutation(selectedAnswer)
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