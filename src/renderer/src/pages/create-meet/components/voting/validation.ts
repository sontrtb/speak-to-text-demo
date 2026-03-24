import * as yup from "yup"

export const formCreateVoteSchema = yup.object({
  id: yup.string().optional(),

  name: yup
    .string()
    .required("Tiêu đề biểu quyết không được để trống"),

  notes: yup.string().optional(),

  time: yup
    .number()
    .transform((_value, originalValue) => {
      return originalValue === "" ? undefined : Number(originalValue)
    })
    .typeError("Thời gian phải là số")
    .required("Thời gian không được để trống")
    .moreThan(0, "Thời gian phải lớn hơn 0"),

  status: yup
    .number()
    .typeError("Trạng thái phải là số")
    .required("Trạng thái không được để trống"),

  files: yup.array().default([])
})

export type ICreateVoteForm = yup.InferType<typeof formCreateVoteSchema>