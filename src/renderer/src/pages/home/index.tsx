import logoBca from "@/assets/logo_bca.png";
import { Button } from "@/components/ui/button";
import { useUserStore } from "@/stores/useUserStore";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { turnOffMicro, turnOnMicro } from "@/lib/micro";
// import { Shield, Video, Calendar, Users } from "lucide-react";

function HomePage() {
    const { user } = useUserStore()
    const isLogin = !!user?.accessToken

    const navigate = useNavigate()

    const onClick = () => {
        // if (isLogin) {
        //     navigate("/dashboard")
        // } else {
        //     navigate("/sign-in")
        // }
    }

    return (
        <div onClick={onClick} className="min-h-screen flex items-center justify-center">
                <Card className="max-w-5xl w-full py-10">
                    <CardContent className="text-center mb-12">
                        <div className="flex justify-center mb-16">
                            <div className="w-52 h-52 flex items-center justify-center">
                                <img
                                    src={logoBca}
                                    alt="Logo C06 Bộ Công an"
                                    className="w-full h-full object-contain"
                                />
                            </div>
                        </div>
                        <h1 className="text-5xl font-bold text-text mb-4 tracking-tight">
                            HỆ THỐNG PHÒNG HỌP THÔNG MINH
                        </h1>
                    </CardContent>

                    <div className="flex justify-center">
                        {
                            isLogin ?
                                <Link to="/dashboard">
                                    <Button size="lg">
                                        Bắt đầu
                                    </Button>
                                </Link> :
                                <Link to="/sign-in">
                                    <Button size="lg">
                                        Đăng nhập
                                    </Button>
                                </Link>
                        }
                    </div>
                </Card>
        </div>
    );
}

export default HomePage;