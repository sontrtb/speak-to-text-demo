import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { useNavigate } from 'react-router-dom'
import { useForm } from "react-hook-form";
import type { SubmitHandler } from "react-hook-form";
import {
    Field,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button";

interface IModalJoinMeet {
    open: boolean,
    setOpen: (open: boolean) => void;
}

function ModalJoinMeet(props: IModalJoinMeet) {
    const { open, setOpen } = props

    const navigate = useNavigate()

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<{ code: string }>()

    const onSubmit: SubmitHandler<{ code: string }> = (data) => {
        navigate(`/meeting-room/${data.code}`)
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Tham gia họp</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)}>
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor="name">Nhập mã cuộc họp</FieldLabel>
                            <Input
                                placeholder="Mã cuộc họp"
                                {...register("code")}
                            />
                        </Field>

                        <Field>
                            <Button type="submit">Tham gia</Button>
                        </Field>
                    </FieldGroup>
                </form>
            </DialogContent>
        </Dialog>
    )
}

export default ModalJoinMeet