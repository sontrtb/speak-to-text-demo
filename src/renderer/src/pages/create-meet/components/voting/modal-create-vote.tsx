import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import InputFile from "@/components/ui/input-file";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formCreateVoteSchema } from "./validation";
import type { ICreateVoteForm } from "./validation";
import { Controller, useForm, useFormContext } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup"
import type { ICreateRoomForm } from "../../validaton";

interface IModalCreateVote {
    open: boolean;
    setOpen: (o: boolean) => void;
}

function ModalCreateVote(props: IModalCreateVote) {
    const { open, setOpen } = props;

    const formCreateMeet = useFormContext<ICreateRoomForm>()

    const {
        register,
        handleSubmit,
        reset,
        control,
        formState: {errors}
    } = useForm({
        resolver: yupResolver(formCreateVoteSchema),
        defaultValues: {
            status: 0,
        }
    })

    const onSubmit = handleSubmit((data: ICreateVoteForm) => {
        const votes = formCreateMeet.getValues("votes") ?? []
        formCreateMeet.setValue("votes", [...votes, {...data, id: new Date().getTime().toString()}])
        reset()
        setOpen(false)
    })

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-sm">
                <DialogHeader>
                    <DialogTitle>Tạo biểu quyết mới</DialogTitle>
                </DialogHeader>
                <FieldGroup className="mt-4">
                    <Field>
                        <Label>Tiêu đề biểu quyết</Label>
                        <Input {...register("name")} error={errors.name?.message}/>
                    </Field>
                    <Field>
                        <Label>Mô tả chi tiết</Label>
                        <Textarea {...register("notes")} error={errors.notes?.message}/>
                    </Field>
                    <Field>
                        <Label>Thời gian biểu quyết (phút)</Label>
                        <Input type="number" {...register("time")} error={errors.time?.message} />
                    </Field>
                    <Field>
                        <Label>File</Label>
                        <Controller
                            name="files"
                            control={control}
                            render={({ field }) => (
                                <InputFile
                                    onChange={field.onChange}
                                />
                            )}
                        />
                    </Field>
                </FieldGroup>
                <DialogFooter className="mt-4">
                    <DialogClose asChild>
                        <Button variant="outline">Đóng</Button>
                    </DialogClose>
                    <Button onClick={onSubmit}>Tạo mới</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export default ModalCreateVote