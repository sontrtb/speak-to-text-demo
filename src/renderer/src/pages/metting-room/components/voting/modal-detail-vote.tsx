import {
    Dialog,
    DialogContent,
} from "@/components/ui/dialog"
import type {ICreateVoteForm} from "../../validation";
import VoteForm from "./vote-form";

interface IModalCreateVote {
    open: boolean;
    setOpen: (o: boolean) => void;
    initValue?: ICreateVoteForm;
}

function ModalDatailVote(props: IModalCreateVote) {
    const { open, setOpen, initValue } = props;    

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-sm">
                <VoteForm
                    type="view"
                    initValue={initValue}
                />
            </DialogContent>
        </Dialog>
    )
}

export default ModalDatailVote