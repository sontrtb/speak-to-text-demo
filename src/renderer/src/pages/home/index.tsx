import BackgroundAuth from "@/components/background-auth";
import logoBca from "@/assets/logo_bca.png";
// import { Button } from "@/components/ui/button";
import { useUserStore } from "@/stores/useUserStore";
import { useNavigate } from "react-router-dom";
// import { Shield, Video, Calendar, Users } from "lucide-react";

function HomePage() {
    const { user } = useUserStore()
    const isLogin = !!user?.accessToken

    const navigate = useNavigate()

    const onClick = () => {
        if (isLogin) {
            navigate("/dashboard")
        } else {
            navigate("/sign-in")
        }
    }

    return (
        <div onClick={onClick}>
            <BackgroundAuth>
                <div className="max-w-5xl w-full relative z-10">
                    <div className="text-center mb-12">
                        <div className="flex justify-center mb-16">
                            <div className="w-40 h-40 flex items-center justify-center">
                                <img
                                    src={logoBca}
                                    alt="Logo C06 Bộ Công an"
                                    className="w-full h-full object-contain"
                                />
                            </div>
                        </div>
                        <h1 className="text-5xl font-bold text-white mb-4 tracking-tight">
                            HỆ THỐNG PHÒNG HỌP THÔNG MINH
                        </h1>
                        {/* <p className="text-xl text-blue-100 max-w-2xl mx-auto leading-relaxed">
                        Giải pháp quản lý và điều hành phòng họp hiện đại, bảo mật cao dành cho cơ quan C06
                    </p> */}
                    </div>

                    {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                        <div className="text-blue-300 mb-3">
                            <Shield className="w-8 h-8" />
                        </div>
                        <h3 className="text-white font-semibold mb-2">Bảo mật cao</h3>
                        <p className="text-blue-200 text-sm">Xác thực đa lớp, mã hóa dữ liệu</p>
                    </div>

                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                        <div className="text-blue-300 mb-3">
                            <Video className="w-8 h-8" />
                        </div>
                        <h3 className="text-white font-semibold mb-2">Online meeting</h3>
                        <p className="text-blue-200 text-sm">Hỗ trợ cuộc họp trực tuyến chất lượng cao</p>
                    </div>

                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                        <div className="text-blue-300 mb-3">
                            <Calendar className="w-8 h-8" />
                        </div>
                        <h3 className="text-white font-semibold mb-2">Quản lý lịch</h3>
                        <p className="text-blue-200 text-sm">Đặt phòng và quản lý lịch họp dễ dàng</p>
                    </div>

                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20 hover:bg-white/15 transition-colors duration-300">
                        <div className="text-blue-300 mb-3">
                            <Users className="w-8 h-8" />
                        </div>
                        <h3 className="text-white font-semibold mb-2">Quản lý văn bản</h3>
                        <p className="text-blue-200 text-sm">Tổ chức tài liệu và biểu quyết</p>
                    </div>
                </div> */}

                    {/* <div className="flex justify-center">
                    {
                        isLogin ?
                            <Link to="/dashboard">
                                <Button
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-12 py-6 text-lg font-semibold rounded-lg">
                                    Bắt đầu
                                </Button>
                            </Link> :
                            <Link to="/sign-in">
                                <Button
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-12 py-6 text-lg font-semibold rounded-lg">
                                    <Shield className="w-5 h-5" />
                                    Đăng nhập
                                </Button>
                            </Link>
                    }
                </div> */}

                    {/* <div className="text-center mt-12 text-blue-200 text-sm">
                    <p>© 2026 Cục C06 - Bộ Công an. Bảo mật và An toàn thông tin</p>
                </div> */}
                </div>
            </BackgroundAuth>
        </div>
    );
}

export default HomePage;