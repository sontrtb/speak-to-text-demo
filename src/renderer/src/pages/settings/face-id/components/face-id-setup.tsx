import { registerFaceImage } from '@/apis/face-id';
import FaceDetection from '@/components/face-detection'
import type { IFaceDetectionRef } from '@/components/face-detection';
import { successToast } from '@/lib/toast';
import { useUserStore } from '@/stores/useUserStore';
import { useMutation } from '@tanstack/react-query';
import { useRef } from 'react'

function FaceIdSetup({ setIsSetup }: { setIsSetup: React.Dispatch<React.SetStateAction<boolean>> }) {
    const { user } = useUserStore()

    const faceDetectionRef = useRef<IFaceDetectionRef>(null)

    const registerFaceImageMutation = useMutation({
        mutationFn: registerFaceImage,
        onSuccess: () => {
            successToast("Cập nhật Face ID thành công")
            setIsSetup(false)
        }
    })

    const handleImageFace = async () => {
        const imageFace = await faceDetectionRef.current?.getImageFace()
        

        if (!user?.accountInfo.userName || !imageFace || registerFaceImageMutation.isPending) return;

        console.log("imageFace", URL.createObjectURL(imageFace))

        registerFaceImageMutation.mutate({
            UserId: user.accountInfo.userName,
            File: imageFace
        })
    }

    return (
        <div className="h-full flex items-center justify-center">
            <FaceDetection
                ref={faceDetectionRef}
                onChecked={(checked) => {
                    if (checked) {
                        handleImageFace()
                    }
                }}
            />

        </div>
    )
}

export default FaceIdSetup