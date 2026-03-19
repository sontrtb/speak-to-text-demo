import { Button } from "@/components/ui/button";
import {
    DialogClose,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import InputFile from "@/components/ui/input-file";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Controller, useForm  } from "react-hook-form";
import type {SubmitHandler} from "react-hook-form";
import { formCreateVoteSchema } from "../../validation";
import type { ICreateVoteForm } from "../../validation";
import { yupResolver } from "@hookform/resolvers/yup"
import { useMeeting } from "../../providers/metting-provider";
import type { IFile } from "@/apis/file";

interface IVoteForm {
    type: "create" | "view"
    initValue?: ICreateVoteForm,
    onSubmit?: SubmitHandler<ICreateVoteForm>
}

function VoteForm(props: IVoteForm) {
    const { onSubmit, initValue, type } = props

    console.log("initValue", initValue)

    const { meeting } = useMeeting()

    const {
        register,
        handleSubmit,
        control,
    } = useForm<ICreateVoteForm>({
        disabled: type === "view",
        resolver: yupResolver(formCreateVoteSchema),
        defaultValues: {
            meetingId: meeting.id,
            status: 0,
            ...initValue
        }
    })

    return (
        <form onSubmit={handleSubmit((values) => onSubmit?.(values))}>
            <DialogHeader>
                <DialogTitle>Tạo biểu quyết mới</DialogTitle>
            </DialogHeader>
            <FieldGroup className="mt-4">
                <Field>
                    <Label className="text-black">Tiêu đề biểu quyết</Label>
                    <Input {...register("name")} />
                </Field>
                <Field>
                    <Label className="text-black">Mô tả chi tiết</Label>
                    <Textarea  {...register("notes")} />
                </Field>
                <Field>
                    <Label className="text-black">Thời gian biểu quyết (phút)</Label>
                    <Input type="number" {...register("time")} />
                </Field>

                <Controller
                    name="files"
                    control={control}
                    render={({ field }) => (
                        <Field>
                            <Label className="text-black">File</Label>
                            <InputFile
                                defaultValue={field.value as IFile[]}
                                disabled={field.disabled}
                                onChange={field.onChange}
                            />
                        </Field>
                    )} />
            </FieldGroup>
            <DialogFooter className="mt-4">
                <DialogClose asChild>
                    <Button variant="outline">Đóng</Button>
                </DialogClose>

                {
                    type !== "view" &&
                    <Button type="submit">Tạo mới</Button>
                }
            </DialogFooter>
        </form>
    )
}

export default VoteForm