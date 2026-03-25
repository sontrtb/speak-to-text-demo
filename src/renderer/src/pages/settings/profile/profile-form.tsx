import {
    Field,
    FieldGroup,
    FieldLabel,
    FieldError,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Controller, useForm   } from "react-hook-form"; import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import type {SubmitHandler} from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup"
import { profileSchema  } from "./validation"
import type {IProfileForm} from "./validation";
import { useMutation, useQuery } from "@tanstack/react-query"
import { successToast } from "@/lib/toast"
import { updateProfile } from "@/apis/profile"
import { useUserStore } from "@/stores/useUserStore";
import { getAllTitle } from "@/apis/common";
import keyQuery from "@/apis/keyQuery";

function ProfileForm() {
    const { user } = useUserStore()

    const getAllTitleQuery = useQuery({
        queryFn: getAllTitle,
        queryKey: [keyQuery.getAllTitle]
    })
    const titleOptions = getAllTitleQuery.data?.data?.map(d => ({
        value: d.code,
        label: d.name
    }))

    const {
        register,
        handleSubmit,
        control,
        formState: { errors },
    } = useForm<IProfileForm>({
        resolver: yupResolver(profileSchema) as any,
        values: user?.accountInfo ?? {},
    })

    const profileMutation = useMutation({
        mutationFn: updateProfile,
        onSuccess: () => {
            successToast("Cập nhật hồ sơ thành công")
        },
    })

    const onSubmit: SubmitHandler<IProfileForm> = (data) => {
        profileMutation.mutate(data)
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)}>
            <FieldGroup>
                <Field>
                    <FieldLabel>Tài khoản</FieldLabel>
                    <Input
                        disabled
                        placeholder="abc123"
                        {...register("userName")}
                    />
                    {errors.userName && (
                        <FieldError>{errors.userName.message}</FieldError>
                    )}
                </Field>

                <Field>
                    <FieldLabel>Tên đầy đủ</FieldLabel>
                    <Input
                        placeholder="Nguyễn Văn A"
                        {...register("fullName")}
                    />
                    {errors.fullName && (
                        <FieldError>{errors.fullName.message}</FieldError>
                    )}
                </Field>

                <Field>
                    <FieldLabel>Đơn vị</FieldLabel>
                    <Input
                        placeholder="orgId"
                        {...register("orgId")}
                        disabled
                    />
                </Field>

                <Field>
                    <FieldLabel>Chức danh</FieldLabel>

                    <Controller
                        name="titleCode"
                        control={control}
                        render={({ field }) => (
                            <Select
                                value={field.value ?? undefined}
                                onValueChange={field.onChange}
                            >
                                <SelectTrigger className="w-full">
                                    <SelectValue placeholder="-- Chọn chức danh --" />
                                </SelectTrigger>

                                <SelectContent>
                                    {titleOptions?.map((opt) => (
                                        <SelectItem key={opt.value} value={opt.value}>
                                            {opt.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                    />

                    {errors.titleCode && (
                        <FieldError>{errors.titleCode.message}</FieldError>
                    )}
                </Field>

                <Field>
                    <FieldLabel>Số điện thoại</FieldLabel>
                    <Input
                        placeholder="0901234567"
                        {...register("phone")}
                        error={errors.phone?.message}
                    />
                </Field>

                <Field>
                    <FieldLabel>Email</FieldLabel>
                    <Input
                        type="email"
                        error={errors.email?.message}
                        placeholder="example@email.com"
                        {...register("email")}
                    />
                </Field>

                <Field>
                    <FieldLabel>Địa chỉ</FieldLabel>
                    <Input
                        placeholder="123 Đường ABC, Quận 1, TP.HCM"
                        error={errors.address?.message}
                        {...register("address")}
                    />
                </Field>

                <Field>
                    <Separator className="my-2" />
                    <Button type="submit" disabled={profileMutation.isPending}>
                        {profileMutation.isPending ? "Đang lưu..." : "Lưu hồ sơ"}
                    </Button>
                </Field>
            </FieldGroup>
        </form>
    )
}

export default ProfileForm