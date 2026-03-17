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
                    className="rounded-lg border border-gray-200 p-4 mt-2 hover:bg-gray-100"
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


                    <div className="mt-4 flex gap-2">
                        <Button
                            className="flex-1 bg-green-600 hover:bg-green-700"
                            onClick={() => handleMeetingAnswerVoteMutation(EAnswer.approved)}
                        >
                            Tán thành
                        </Button>
                        <Button
                            className="flex-1 bg-orange-600 hover:bg-orange-700"
                            onClick={() => handleMeetingAnswerVoteMutation(EAnswer.not_approved)}
                        >
                            Không tán thành
                        </Button>
                        <Button
                            className="flex-1"
                            onClick={() => handleMeetingAnswerVoteMutation(EAnswer.voiceless)}
                        >
                            Không biểu quyết
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

export default ModalVotting