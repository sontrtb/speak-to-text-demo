import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { useMutation } from "@tanstack/react-query"
import { startQuickMeeting } from "@/apis/meeting"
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
import moment from "moment";

interface IModalCreateMeet {
    open: boolean,
    setOpen: (open: boolean) => void;
}

function ModalCreateMeet(props: IModalCreateMeet) {
    const { open, setOpen } = props

    const navigate = useNavigate()

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<{ name: string }>({
        defaultValues: {
            name: `Cuộc họp ngày ${moment().format("DD/MM/YYYY")}`
        }
    })

    const startQuickMeetingMutation = useMutation({
        mutationFn: startQuickMeeting,
        onSuccess: (res) => {
            navigate(`/meeting-room/${res.data}`)
        }
    })

    const onSubmit: SubmitHandler<{ name: string }> = (data) => {
        startQuickMeetingMutation.mutate(data.name)
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Tạo cuộc họp mới</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)}>
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor="name">Tên cuộc họp</FieldLabel>
                            <Input
                                placeholder="Tên cuộc họp"
                                {...register("name")}
                            />
                        </Field>

                        <Field>
                            <Button type="submit">Tạo mới</Button>
                        </Field>
                    </FieldGroup>
                </form>
            </DialogContent>
        </Dialog>
    )
}

export default ModalCreateMeet