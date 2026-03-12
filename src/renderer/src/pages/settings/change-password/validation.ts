import * as yup from 'yup'

export const changePasswordSchema = yup.object({
  currentPassword: yup
    .string()
    .required('Vui lòng nhập mật khẩu hiện tại.'),
  newPassword: yup
    .string()
    .required('Vui lòng nhập mật khẩu mới.')
    .min(8, 'Mật khẩu mới phải có ít nhất 8 ký tự.')
    .notOneOf(
      [yup.ref('currentPassword')],
      'Mật khẩu mới không được trùng với mật khẩu hiện tại.'
    ),
  confirmPassword: yup
    .string()
    .required('Vui lòng nhập lại mật khẩu mới.')
    .oneOf([yup.ref('newPassword')], 'Mật khẩu nhập lại không khớp.'),
})

export type IChangePasswordForm = {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}