import { deleteFaceImage } from "@/apis/face-id";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useUserStore } from "@/stores/useUserStore";
import { useMutation } from "@tanstack/react-query";
import { Scan, Camera, Sun, Eye } from "lucide-react";

function FaceIDIntrol({ setIsSetup }: { setIsSetup: React.Dispatch<React.SetStateAction<boolean>> }) {
  const { user } = useUserStore()

  const deleteFaceImageMutation = useMutation({
    mutationFn: deleteFaceImage,
    onSuccess: () => {
      setIsSetup(true)
    }
  })
  const resetSetting = () => {
    deleteFaceImageMutation.mutate(user!.accountInfo.userName!)
  }

  return (
    <div className="h-full flex items-center justify-center pt-10">
      <div className="w-full max-w-sm flex flex-col items-center">

        {/* Header */}
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 bg-blue-500 rounded-2xl flex items-center justify-center">
            <Scan size={20} color="white" strokeWidth={2} />
          </div>
          <span className="text-text text-2xl font-bold tracking-tight">Face ID</span>
        </div>

        <p className="text-white/80 text-center mb-10 leading-relaxed">
          Giúp bạn đăng nhập{" "}
          <span className="text-primary font-medium">nhanh chóng</span> và{" "}
          <span className="text-primary font-medium">an toàn</span> hơn
        </p>

        {/* Notes */}
        <div className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-5 mb-6">
          <p className="text-gray-400 text-xs font-semibold uppercase tracking-widest mb-4">
            Lưu ý khi quét
          </p>
          <div className="flex flex-col gap-3">
            {[
              { icon: Camera, text: "Giữ camera cách mặt 50cm" },
              { icon: Sun, text: "Đảm bảo ánh sáng đủ" },
              { icon: Eye, text: "Nhìn thẳng vào camera" },
            ].map(({ icon: Icon, text }, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
                  <Icon size={15} className="text-blue-500" strokeWidth={2} />
                </div>
                <span className="text-gray-600 text-sm">{text}</span>
              </div>
            ))}
          </div>
        </div>

        {
          user?.accountInfo.faceId ?
            <div className="flex flex-col gap-4 justify-center">
              <Separator className="w-full"/>
              <p className="text-text">Tài khoản đã thiết lập Face ID</p>
              <Button size="lg" onClick={resetSetting} isLoading={deleteFaceImageMutation.isPending}>
                Thiết lập lại
              </Button>
            </div> :
            <Button size="lg" onClick={() => setIsSetup(true)}>
              Thiết lập
            </Button>
        }

      </div>
    </div>
  );
}

export default FaceIDIntrol