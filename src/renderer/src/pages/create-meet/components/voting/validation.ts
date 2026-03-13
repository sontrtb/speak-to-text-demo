import * as yup from "yup"

export const formCreateVoteSchema = yup.object({
  id: yup.string().optional(),
  name: yup
    .string()
    .required("Name is required"),
  notes: yup.string().optional(),
  time: yup
    .number()
    .transform((_value, originalValue) => {
      return originalValue === "" ? undefined : Number(originalValue)
    })
    .typeError("Time must be a number")
    .required("Time is required"),

  status: yup
    .number()
    .typeError("Status must be a number")
    .required("Status is required"),

  files: yup.array().default([])
})

export type ICreateVoteForm = yup.InferType<typeof formCreateVoteSchema>