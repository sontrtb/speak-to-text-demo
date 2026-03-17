import {
    Card,
    CardContent,
    CardHeader,
} from "@/components/ui/card"

import BackgroundAuth from "@/components/background-auth"
import logoBca from "@/assets/logo_bca.png"
import LoginForm from "./components/login-form"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import LoginGuestForm from "./components/login-guest-form"
import LogoutDetectorProvider from "@/providers/logout-detector-provider"

export function SignIn() {

    return (
        <LogoutDetectorProvider>
            <BackgroundAuth>
                <Card className="w-lg p-0">
                    <CardHeader className="p-0">
                        <div className="bg-linear-to-r from-blue-700 to-blue-900 p-8 text-center relative overflow-hidden rounded-t-xl">
                            <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.1)_25%,transparent_25%,transparent_75%,rgba(255,255,255,0.1)_75%)] bg-size-[2rem_2rem]" />
                            <div className="relative z-10">
                                <div className="flex justify-center mb-4">
                                    <div className="w-20 h-20 flex items-center justify-center">
                                        <img
                                            src={logoBca}
                                            alt="Logo C06 Bộ Công an"
                                            className="w-full h-full object-contain"
                                        />
                                    </div>
                                </div>
                                <h2 className="text-2xl font-bold text-white mb-2">
                                    Đăng nhập hệ thống
                                </h2>
                                <p className="text-blue-100 text-sm">
                                    Hệ thống phòng họp thông minh C06
                                </p>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent>
                        <Tabs defaultValue="login" className="items-center">
                            <TabsList>
                                <TabsTrigger value="login">Tài khoản định danh</TabsTrigger>
                                <TabsTrigger value="guest">Tài khoản khách</TabsTrigger>
                            </TabsList>
                            <TabsContent value="login">
                                <LoginForm />
                            </TabsContent>
                            <TabsContent value="guest">
                                <LoginGuestForm />
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                </Card>
            </BackgroundAuth>
        </LogoutDetectorProvider>
    )
}
