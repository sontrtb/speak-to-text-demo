import type { IFile } from "@/apis/file"
import * as yup from "yup"

/**
 * Schema validate form create vote
 */
export const formCreateVoteSchema = yup.object({
  meetingId: yup
    .string()
    .required("Meeting ID is required"),

  name: yup
    .string()
    .required("Name is required"),

  notes: yup
    .string()
    .required("Notes is required"),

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

  files: yup
    .array()
    .of(yup.mixed<IFile>())
    .default([])
})

export type ICreateVoteForm = yup.InferType<typeof formCreateVoteSchema>