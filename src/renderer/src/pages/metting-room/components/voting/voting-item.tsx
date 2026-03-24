import keyQuery from "@/apis/keyQuery"
import { EAnswer, endMeetingVote, EStatusVote, startMeetingVote } from "@/apis/vote"
import type { IMeetingVote } from "@/apis/vote";
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Clock, MinusCircle, ThumbsDown, ThumbsUp } from "lucide-react"
import { useMemo } from "react"
import { useMeeting } from "../../providers/metting-provider"
import CountdownTimer from "./countdown-timer"
import FileUi from "@/components/file-ui";
import { useUserMeeting } from "../../providers/user-metting-provider";

interface IVotingItem {
    vote: IMeetingVote
}

function VotingItem(props: IVotingItem) {
    const { vote } = props

    const { meeting } = useMeeting()

    const { isMainMember } = useUserMeeting()

    const renderStatus = useMemo(() => {
        let text = "Chưa biểu quyết"
        let color = "bg-gray-600"
        switch (vote.status) {
            case EStatusVote.inProgress:
                text = "Đang biểu quyết"
                color = "bg-orange-600"
                break;
            case EStatusVote.done:
                text = "Đã biểu quyết"
                color = "bg-green-600"
                break;
        }

        return { text, color }
    }, [vote.status])

    const queryClient = useQueryClient()
    const onRefetch = () => {
        queryClient.refetchQueries({
            queryKey: [keyQuery.meetingVote, meeting.id]
        })
    }

    const startVoteMutation = useMutation({
        mutationFn: startMeetingVote,
        onSuccess: onRefetch
    })

    const onStartVote = () => {
        startVoteMutation.mutate(vote)
    }

    const endVoteMutation = useMutation({
        mutationFn: endMeetingVote,
        onSuccess: onRefetch
    })
    const onEndVote = () => {
        endVoteMutation.mutate(vote)
    }

    const voteResultsLength = useMemo(() => {
        let approved = 0;
        let notApproved = 0;
        let voiceless = 0;

        vote.results?.forEach(v => {
            if (v.answer === EAnswer.approved) {
                approved += 1
            } else if (v.answer === EAnswer.not_approved) {
                notApproved += 1
            } else {
                voiceless += 1
            }
        })

        const total = approved + notApproved + voiceless

        return {
            approved, notApproved, voiceless, total
        }
    }, [vote.results])

    const votePercent = useMemo(() => {
        const total = voteResultsLength.total
        if (!total) return { approved: 0, notApproved: 0, voiceless: 0 }

        return {
            approved: Math.round((voteResultsLength.approved / total) * 100),
            notApproved: Math.round((voteResultsLength.notApproved / total) * 100),
            voiceless: Math.round((voteResultsLength.voiceless / total) * 100),
        }
    }, [voteResultsLength])

    return (
        <>
            <div
                className="rounded-lg border border-gray-200 p-4 mt-2 bg-white"
            >
                <div className="flex items-center gap-4">
                    <Badge className={cn(renderStatus.color)} >
                        <Clock size={14} />
                        {renderStatus.text}
                    </Badge>
                    <p className="text-gray-500 text-sm">ID: {vote.id}</p>
                </div>

                <p className="font-semibold mt-2 text-2xl">{vote.name}</p>

                <p>{vote.notes}</p>

                <div className="flex items-center justify-between text-gray-600">
                    <p className="text-sm mt-2">Thời gian: {vote.time} phút</p>

                    {
                        vote.status === EStatusVote.inProgress &&
                        <Badge className="mt-2">
                            {
                                vote.updateDate &&
                                <CountdownTimer
                                    startDate={vote.updateDate}
                                    durationMinutes={vote.time}
                                    onExpire={onEndVote}
                                />
                            }
                        </Badge>
                    }
                </div>

                {
                    vote.files && vote.files.length > 0 && <>
                        <p className="text-sm mt-2">Văn bản đính kèm:</p>
                        <div>
                            {
                                vote.files?.map(file => (
                                    <FileUi
                                        key={file.id}
                                        file={file}
                                    />
                                ))
                            }
                        </div>
                    </>
                }

                {
                    vote.status === EStatusVote.done &&
                    <>
                        <div className="flex items-center gap-2 mt-2">
                            <ThumbsUp size={16} />
                            <div className="h-2 w-full flex-1 bg-accent rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-green-600 transition-all duration-300"
                                    style={{ width: `${votePercent.approved}%` }}
                                />
                            </div>
                            <p className="font-semibold whitespace-nowrap text-sm w-18 text-right">
                                {votePercent.approved}% ({voteResultsLength.approved}/{voteResultsLength.total})
                            </p>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                            <ThumbsDown size={16} />
                            <div className="h-2 w-full flex-1 bg-accent rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-red-600 transition-all duration-300"
                                    style={{ width: `${votePercent.notApproved}%` }}
                                />
                            </div>
                            <p className="font-semibold whitespace-nowrap text-sm w-18 text-right">
                                {votePercent.notApproved}% ({voteResultsLength.notApproved}/{voteResultsLength.total})
                            </p>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                            <MinusCircle size={16} />
                            <div className="h-2 w-full flex-1 bg-accent rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gray-500 transition-all duration-300"
                                    style={{ width: `${votePercent.voiceless}%` }}
                                />
                            </div>
                            <p className="font-semibold whitespace-nowrap text-sm w-18 text-right">
                                {votePercent.voiceless}% ({voteResultsLength.voiceless}/{voteResultsLength.total})
                            </p>
                        </div>
                    </>
                }

                {
                    meeting.status === 1 &&
                    <div className="mt-4 flex gap-2">
                        {
                            vote.status === EStatusVote.notYet &&
                            <Button
                                className="flex-1 bg-green-600 hover:bg-green-700"
                                onClick={onStartVote}
                            >
                                Bắt đầu biểu quyết
                            </Button>
                        }
                        {
                            vote.status === EStatusVote.inProgress && isMainMember &&
                            <>
                                <Button
                                    className="flex-1 bg-red-600 hover:bg-red-700"
                                    onClick={onEndVote}
                                >
                                    Kết thúc biểu quyết
                                </Button>
                            </>
                        }
                    </div>
                }

            </div>
        </>
    )
}

export default VotingItem