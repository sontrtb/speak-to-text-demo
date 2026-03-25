import * as yup from 'yup'

export const profileSchema = yup.object({
  userName: yup.string().notRequired(),
  fullName: yup.string().notRequired(),
  orgId: yup.string().notRequired(),
  titleCode: yup.string().notRequired(),
  phone: yup
    .string()
    .notRequired()
    .matches(/^[0-9]{10,11}$/, {
      message: 'Số điện thoại không hợp lệ.',
      excludeEmptyString: true,
    }),
  email: yup
    .string()
    .notRequired()
    .email('Email không hợp lệ.'),
  address: yup.string().notRequired(),
})

export type IProfileForm = {
  userName?: string | null
  fullName?: string | null
  orgId?: string | null
  titleCode?: string | null
  phone?: string | null
  email?: string | null
  address?: string | null
}