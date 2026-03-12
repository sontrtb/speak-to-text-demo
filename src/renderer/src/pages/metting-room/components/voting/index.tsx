import { Button } from "@/components/ui/button"
import VotingItem from "./voting-item"
import { useQuery } from "@tanstack/react-query"
import keyQuery from "@/apis/keyQuery"
import { useMeeting } from "../../providers/metting-provider"
import { EStatusVote, meetingVote } from "@/apis/vote"
import ModalCreateVote from "./modal-create-vote"
import { useMemo, useState } from "react"
import { cn } from "@/lib/utils"

function Voting() {
    const { meeting } = useMeeting()

    const [openCreate, setOpenCreate] = useState(false)

    const meetingVoteQuery = useQuery({
        queryFn: () => meetingVote(meeting.id),
        queryKey: [keyQuery.meetingVote, meeting.id]
    })
    const meetingVoteList = meetingVoteQuery.data?.data

    const countMeeting = useMemo(() => {
        let notYet = 0;
        let inProgress = 0;
        let done = 0;

        meetingVoteList?.forEach(m => {
            if (m.status === EStatusVote.notYet) {
                notYet += 1
            } else if (m.status === EStatusVote.done) {
                done += 1
            } else {
                inProgress += 1
            }
        })

        return { notYet, inProgress, done }
    }, [meetingVoteList])

    return (
        <div className="mt-4 flex justify-center">
            <div className="w-4xl">
                    <div className="flex gap-4">
                        <div className="flex-1 bg-linear-to-br from-blue-50 to-blue-100 rounded-lg p-3 border border-blue-200">
                            <p className="text-2xl font-bold text-blue-900">{meetingVoteList?.length}</p>
                            <p className="text-xs text-blue-700">Tổng số</p>
                        </div>
                        <div className="flex-1 bg-linear-to-br from-green-50 to-green-100 rounded-lg p-3 border border-green-200">
                            <p className="text-2xl font-bold text-green-900">{countMeeting.done}</p>
                            <p className="text-xs text-green-700">Đã BQ</p>
                        </div>
                        <div className="flex-1 bg-linear-to-br from-orange-50 to-orange-100 rounded-lg p-3 border border-orange-200">
                            <p className="text-2xl font-bold text-orange-900">{countMeeting.notYet}</p>
                            <p className="text-xs text-orange-700">Chưa BQ</p>
                        </div>
                    </div>

                    <Button
                        disabled={meeting.status === 2}
                        className="w-full mt-4"
                        onClick={() => setOpenCreate(true)}
                    >
                        Tạo biểu quyết mới
                    </Button>

                    <div className={cn(
                        "mt-6  overflow-scroll hide-scrollbar",
                        meeting.status === 1 ? "h-[calc(100vh-337px)]" : "h-[calc(100vh-380px)]"
                    )}>
                        {
                            meetingVoteList?.map((vote, index) => (
                                <VotingItem key={index} vote={vote} />
                            ))
                        }
                    </div>

                    <ModalCreateVote
                        open={openCreate}
                        setOpen={setOpenCreate}
                    />
            </div>
        </div>
    )
}

export default Voting