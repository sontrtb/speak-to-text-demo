import { Card, CardContent } from "@/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Controller, useWatch } from "react-hook-form"
import type { UseFormReturn } from "react-hook-form";
import type { ICreateRoomForm } from "../validaton"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import InputFile from "@/components/ui/input-file";
import { useQuery } from "@tanstack/react-query";
import keyQuery from "@/apis/keyQuery";
import { listRoom } from "@/apis/room";
import { DatePicker } from "@/components/ui/date-picker";
import Empty from "@/components/ui/empty";
import FileUi from "@/components/file-ui";

function InforMeet({ form }: { form: UseFormReturn<ICreateRoomForm> }) {
    const { formState, register, control } = form

    const listRoomQuery = useQuery({
        queryFn: listRoom,
        queryKey: [keyQuery.listRoom]
    })
    const roomOptions = listRoomQuery.data?.data?.data.map(room => ({ ...room, value: room.code, label: room.name }))

    const files = useWatch({
        control: control,
        name: "files",
    })

    return (
        <Card className="h-[calc(100vh-216px)] overflow-scroll hide-scrollbar">
            <CardContent className="grid grid-cols-2 gap-8">
                <FieldGroup>
                    <Field>
                        <FieldLabel>Tên cuộc họp</FieldLabel>
                        <Input
                            placeholder="Cuộc họp ABC..."
                            error={formState.errors.name?.message}
                            {...register("name")}
                        />
                    </Field>

                    <Field>
                        <FieldLabel>Nội dung / Mục tiêu</FieldLabel>
                        <Input
                            placeholder="abc123"
                            error={formState.errors.meetContent?.message}
                            {...register("meetContent")}
                        />
                    </Field>

                    <Field>
                        <FieldLabel>Phòng họp</FieldLabel>

                        <Controller
                            name="roomId"
                            control={control}
                            render={({ field }) => (
                                <Select
                                    value={field.value ?? undefined}
                                    onValueChange={(value) => {
                                        field.onChange(value)
                                        form.setValue("roomLayouts", [])
                                    }}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="-- Phòng họp --" />
                                    </SelectTrigger>

                                    <SelectContent>
                                        {roomOptions?.map((opt) => (
                                            <SelectItem key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        />

                        {formState.errors.roomId && (
                            <FieldError>{formState.errors.roomId.message}</FieldError>
                        )}
                    </Field>

                    <Field>
                        <FieldLabel>Thời gian bắt đầu dự kiến</FieldLabel>
                        <Controller
                            name="expectedStartTime"
                            control={control}
                            render={({ field }) => (
                                <DatePicker
                                    enableTime
                                    onChange={field.onChange}
                                    value={field.value}
                                />)}
                        />
                        {formState.errors.expectedStartTime && (
                            <FieldError>{formState.errors.expectedStartTime.message}</FieldError>
                        )}
                    </Field>

                    <Field>
                        <FieldLabel>Ghi chú</FieldLabel>
                        <Textarea
                            placeholder="abc123"
                            error={formState.errors.notes?.message}
                            {...register("notes")}
                        />
                    </Field>

                    <Field>
                        <FieldLabel>File đính kèm</FieldLabel>
                        <Controller
                            name="files"
                            control={control}
                            render={({ field }) => (
                                <InputFile
                                    isPreview={false}
                                    onChange={field.onChange}
                                />
                            )}
                        />
                    </Field>
                </FieldGroup>

                <div>
                    <FieldLabel>File đính kèm</FieldLabel>
                    {
                        files?.length > 0 ?
                            files.map(file => <FileUi key={file?.id} file={file!} />) :
                            <Empty />
                    }
                </div>
            </CardContent>
        </Card>
    )
}

export default InforMeet