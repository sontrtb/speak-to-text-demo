import { joinAsGuest } from "@/apis/auth";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUserStore } from "@/stores/useUserStore";
import { useMutation } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";

function getId(value?: string): string | null {
    if(!value) return null

  const index = value.lastIndexOf("/");
  return index !== -1 ? value.substring(index + 1) : null;
}

function LoginGuestForm() {
    const [searchParams] = useSearchParams()
    const redirect = searchParams.get("redirect") ?? undefined
    const meetingId = getId(redirect)

    const { setUser } = useUserStore()
    const navigate = useNavigate()

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<{ name: string, meetingId: string }>({
        // resolver: yupResolver(formCreateVoteSchema),
        defaultValues: {
            name: "",
            meetingId: meetingId ?? ""
        }
    })

    const joinAsGuestMutation = useMutation({
        mutationFn: joinAsGuest,
        onSuccess: (res) => {
            if (res.data) {
                setUser(res.data)
                navigate(redirect ?? "/dashboard")
            }
        },
    })

    const onSubmit = (data: { name: string, meetingId: string }) => {
        joinAsGuestMutation.mutate(data)
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="w-md mt-4 pb-8">
            <FieldGroup className="mt-4">

                <Field>
                    <Label>Tên</Label>
                    <Input {...register("name")} placeholder="Nhập tên của bạn" />
                </Field>
                
                <Field>
                    <Label>Mã phòng</Label>
                    <Input {...register("meetingId")} placeholder="Nhập tên của bạn" />
                </Field>

                <Field>
                    <Button type="submit">Vào phòng họp</Button>
                </Field>
            </FieldGroup>
        </form>
    )
}

export default LoginGuestForm