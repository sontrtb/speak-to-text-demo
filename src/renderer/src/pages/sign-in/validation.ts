import { z } from 'zod'

export const formSchema = z.object({
  username: z
    .string()
    .min(1, { message: 'Tên đăng nhập là bắt buộc.' }),
  password: z
    .string()
    .min(1, { message: 'Mật khẩu là bắt buộc.' })
})

export type ILoginForm = z.infer<typeof formSchema>