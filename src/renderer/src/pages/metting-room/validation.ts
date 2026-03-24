import type { IFile } from "@/apis/file"
import * as yup from "yup"

/**
 * Schema validate form create vote
 */
export const formCreateVoteSchema = yup.object({
  meetingId: yup
    .string()
    .required("Mã cuộc họp là bắt buộc"),

  name: yup
    .string()
    .required("Tên là bắt buộc"),

  notes: yup
    .string()
    .required("Ghi chú là bắt buộc"),

  time: yup
    .number()
    .transform((_value, originalValue) => {
      return originalValue === "" ? undefined : Number(originalValue)
    })
    .typeError("Thời gian phải là số")
    .required("Thời gian là bắt buộc")
    .moreThan(0, "Thời gian phải lớn hơn 0"),

  status: yup
    .number()
    .typeError("Trạng thái phải là số")
    .required("Trạng thái là bắt buộc"),

  files: yup
    .array()
    .of(yup.mixed<IFile>())
    .default([])
})

export type ICreateVoteForm = yup.InferType<typeof formCreateVoteSchema>