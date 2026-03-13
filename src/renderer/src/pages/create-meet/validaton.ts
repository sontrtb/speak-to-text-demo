import type { IFile } from '@/apis/file'
import * as yup from 'yup'

export const createRoomSchema = yup.object({
  name: yup.string(),
  roomId: yup.string().optional(),
  notes: yup.string().optional(),
  meetContent: yup.string().optional(),
  expectedStartTime: yup.date(),
  personal: yup.array().of(
    yup.object({
      id: yup.string().required(),
      isChuTri: yup.boolean().optional().nullable(),
      isThuKy: yup.boolean().optional().nullable(),
      isThanhVien: yup.boolean().optional().nullable(),
      fullName: yup.string().optional(),
      userName: yup.string().optional(),
      isParticipateInVoting: yup
        .boolean()
        .nullable()
    })
  ).optional(),
  roomLayouts: yup.array().of(
    yup.object({
      roomItemId: yup.string().required(),
      userId: yup.string().required(),
      isActive: yup.boolean().required(),
    })
  ).optional(),
  files: yup
    .array()
    .of(yup.mixed<IFile>())
    .default([]),
  votes: yup.array().of(
    yup.object({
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
      files: yup
        .array()
        .of(yup.mixed<IFile>())
        .default([])
    })
  ).optional()
})

export type ICreateRoomForm = yup.InferType<typeof createRoomSchema>