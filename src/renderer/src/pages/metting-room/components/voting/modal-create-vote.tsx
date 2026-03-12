import {
    Dialog,
    DialogContent,
} from "@/components/ui/dialog"
import type {ICreateVoteForm} from "../../validation";
import type {SubmitHandler} from "react-hook-form";
import { useMeeting } from "../../providers/metting-provider";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createMeetingVote } from "@/apis/vote";
import keyQuery from "@/apis/keyQuery";
import { successToast } from "@/lib/toast";
import VoteForm from "./vote-form";

interface IModalCreateVote {
    open: boolean;
    setOpen: (o: boolean) => void;
}

function ModalCreateVote(props: IModalCreateVote) {
    const { open, setOpen } = props;

    const { meeting } = useMeeting()
    
    const queryClient = useQueryClient()
    const createVoteMutation = useMutation({
        mutationFn: createMeetingVote,
        onSuccess: () => {
            successToast("Success")
            // reset()
            setOpen(false)
            queryClient.refetchQueries({
                queryKey: [keyQuery.meetingVote, meeting.id]
            })
        }
    })

    const onSubmit: SubmitHandler<ICreateVoteForm> = (data) => {
        createVoteMutation.mutate(data)
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-sm">
                <VoteForm
                    type="create"
                    onSubmit={onSubmit}
                />
            </DialogContent>
        </Dialog>
    )
}

export default ModalCreateVote