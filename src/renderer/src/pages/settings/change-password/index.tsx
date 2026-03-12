import ContentSection from "@/components/layout/sidebar-mini/content-section";
import { useForm  } from "react-hook-form";
import type {SubmitHandler} from "react-hook-form";
import { changePasswordSchema  } from "./validation";
import type {IChangePasswordForm} from "./validation";
import { yupResolver } from "@hookform/resolvers/yup";
import { useMutation } from "@tanstack/react-query";
import { changePassword } from "@/apis/profile";
import { successToast } from "@/lib/toast";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { InputPassword } from "@/components/ui/input-password";

export default function ChangePassword() {

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<IChangePasswordForm>({
    resolver: yupResolver(changePasswordSchema) as any,
  })

  const changePasswordMutation = useMutation({
    mutationFn: changePassword,
    onSuccess: () => {
      successToast("Đổi mật khẩu thành công")
      reset()
    },
  })

  const onSubmit: SubmitHandler<IChangePasswordForm> = (data) => {
    changePasswordMutation.mutate(data)
  }

  return (
    <ContentSection
      title='Đổi mật khẩu'
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel>Mật khẩu hiện tại</FieldLabel>
            <InputPassword
              placeholder="Nhập mật khẩu hiện tại"
              {...register("currentPassword")}
            />
            {errors.currentPassword && (
              <FieldError>{errors.currentPassword.message}</FieldError>
            )}
          </Field>

          <Field>
            <FieldLabel>Mật khẩu mới</FieldLabel>
            <InputPassword
              placeholder="Nhập mật khẩu mới"
              {...register("newPassword")}
            />
            {errors.newPassword && (
              <FieldError>{errors.newPassword.message}</FieldError>
            )}
          </Field>

          <Field>
            <FieldLabel>Nhập lại mật khẩu mới</FieldLabel>
            <InputPassword
              placeholder="Nhập lại mật khẩu mới"
              {...register("confirmPassword")}
            />
            {errors.confirmPassword && (
              <FieldError>{errors.confirmPassword.message}</FieldError>
            )}
          </Field>

          <Field>
            <Button type="submit" disabled={changePasswordMutation.isPending}>
              {changePasswordMutation.isPending ? "Đang lưu..." : "Đổi mật khẩu"}
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </ContentSection>
  )
}
