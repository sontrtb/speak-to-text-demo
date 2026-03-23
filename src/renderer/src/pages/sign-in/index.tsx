import {
    Card,
    CardContent,
    CardHeader,
} from "@/components/ui/card"

import logoBca from "@/assets/logo_bca.png"
import LoginForm from "./components/login-form"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import LoginGuestForm from "./components/login-guest-form"
import LogoutDetectorProvider from "@/providers/logout-detector-provider"

export function SignIn() {

    return (
        <LogoutDetectorProvider>
            <div className="min-h-screen flex items-center justify-center">
                <Card className="w-xl">
                    <CardHeader className="flex flex-col mb-4 items-center">
                        <img
                            src={logoBca}
                            alt="Logo C06 Bộ Công an"
                            className="w-24 h-24 object-contain"
                        />
                        <h2 className="text-3xl font-bold text-text">
                            Đăng nhập hệ thống
                        </h2>
                        <p className="text-text">
                            Hệ thống phòng họp thông minh C06
                        </p>
                    </CardHeader>

                    <CardContent>
                        <Tabs defaultValue="login" className="items-center">
                            <TabsList className="bg-primary">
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
            </div>
        </LogoutDetectorProvider >
    )
}
