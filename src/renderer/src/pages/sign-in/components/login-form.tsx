import {
    Field,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import type { ILoginForm } from "../validation"
import type { SubmitHandler } from "react-hook-form";
import { useForm } from "react-hook-form"
import { Separator } from "@/components/ui/separator"
import { useMutation } from "@tanstack/react-query"
import { login } from "@/apis/auth"
import { errorToast, successToast } from "@/lib/toast"
import { useUserStore  } from "@/stores/useUserStore"
import type {IUserStore} from "@/stores/useUserStore";
import { useNavigate, useSearchParams } from "react-router-dom"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { useRef, useState } from "react";
import FaceDetection from "@/components/face-detection";
import type { IFaceDetectionRef } from "@/components/face-detection";
import { loginFaceImage } from "@/apis/face-id";
import { listMeeting } from "@/apis/meeting";
import type { IListMeetingParams } from "@/apis/meeting";
import moment from "moment";
import type { IDataResponse } from "@/apis/root-api";
import { InputPassword } from "@/components/ui/input-password";

const FACE_ID_MAX_RETRIES = 10

function LoginForm() {
    const { setUser } = useUserStore()
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const redirect = searchParams.get("redirect") ?? undefined

    const [openFaceId, setOpenFaceId] = useState(true)
    const [faceIdErrorCount, setFaceIdErrorCount] = useState(0)

    const params: IListMeetingParams = {
        expectedStartTime: moment().format("YYYY-MM-DD")
    }
    const listMeetingQuery = useMutation({
        mutationFn: listMeeting
    })

    const onLoginSuccess = (res: IDataResponse<IUserStore>) => {
        if (res.data) {
            setUser(res.data)

            listMeetingQuery.mutate(params, {
                onSuccess: (listMeet) => {
                    const liveMeeting = listMeet.data?.data?.find(m => m.status === 1 || m.status === 0)

                    const isThamGia = liveMeeting?.personal.find(p => p.userName === res.data?.accountInfo.userName)

                    if (isThamGia && liveMeeting?.id) {
                        navigate(`/meeting-room/${liveMeeting.id}`)
                    } else {
                        navigate(redirect ?? "/dashboard")
                    }
                }
            })
        }
    }

    const {
        register,
        handleSubmit,
    } = useForm<ILoginForm>()

    const loginMutation = useMutation({
        mutationFn: login,
        onSuccess: (res) => {
            successToast("Đăng nhập thành công")
            onLoginSuccess(res)
        },
    })

    const onSubmit: SubmitHandler<ILoginForm> = (data) => {
        loginMutation.mutate(data)
    }

    // face id
    const faceDetectionRef = useRef<IFaceDetectionRef>(null)

    const registerFaceImageMutation = useMutation({
        mutationFn: loginFaceImage,
        onSuccess: (res) => {
            setOpenFaceId(false)
            successToast("Đăng nhập Face ID thành công")
            onLoginSuccess(res)
        },
        onError: () => {
            setFaceIdErrorCount((prev) => {
                const next = prev + 1
                if (next >= FACE_ID_MAX_RETRIES) {
                    setOpenFaceId(false)
                    errorToast("Đăng nhập Face ID không thành công. Vui lòng nhập tài khoản")
                    return 0
                }
                return next
            })
        }
    })

    const handleImageFace = async () => {
        const imageFace = await faceDetectionRef.current?.getImageFace()

        if (imageFace && !registerFaceImageMutation.isPending) {
            registerFaceImageMutation.mutate(imageFace)
        }
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="w-md mt-4 pb-8">
            <FieldGroup>
                <Field>
                    <FieldLabel className="text-black">Tên đăng nhập</FieldLabel>
                    <Input
                        placeholder="Nhập tên đăng nhập"
                        className="text-black"
                        {...register("username")}
                    />
                </Field>

                <Field>
                    <FieldLabel className="text-black">Mật khẩu</FieldLabel>
                    <InputPassword
                        type="password"
                        className="text-black"
                        {...register("password")}
                        placeholder="Nhập mật khẩu"    
                    />
                </Field>

                <Field>
                    <Button
                        type="submit"
                        isLoading={listMeetingQuery.isPending || listMeetingQuery.isPending}
                    >Đăng nhập</Button>
                    <Separator className="my-4" />

                    <Button variant="outline" type="button" onClick={() => setOpenFaceId(true)}>
                        Đăng nhập bằng Face ID
                    </Button>

                    {/* <Button variant="outline" type="button" onClick={() => {
                        window.micro.start()
                    }}>
                        Bật mic
                    </Button>

                    <Button variant="outline" type="button" onClick={() => {
                        window.micro.stop()
                    }}>
                        Tắt mic
                    </Button> */}
                </Field>
            </FieldGroup>

            <Dialog
                open={openFaceId}
                onOpenChange={(open) => {
                    setOpenFaceId(open)
                    if (open) setFaceIdErrorCount(0)
                }}
            >
                <DialogContent className="max-w-210!">
                    <DialogHeader className="w-200">
                        <DialogTitle>Đăng nhập bằng Face ID</DialogTitle>
                    </DialogHeader>

                    {faceIdErrorCount > 0 && (
                        <p className="text-sm text-muted-foreground text-center">
                            Thử lại ({faceIdErrorCount}/{FACE_ID_MAX_RETRIES})
                        </p>
                    )}

                    <div className="w-full flex justify-center mt-4">
                        <FaceDetection
                            ref={faceDetectionRef}
                            onChecked={(checked) => {
                                if (checked) {
                                    handleImageFace()
                                }
                            }}
                        />
                    </div>
                </DialogContent>
            </Dialog>
        </form>
    )
}

export default LoginForm