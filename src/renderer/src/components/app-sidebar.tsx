import { EManagerMeeting } from "@/apis/auth"
import logoBca from "@/assets/logo_bca.png"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar"
import { useRightStore } from "@/stores/useRightStore"
import { Link, useLocation, useNavigate } from "react-router-dom"
import {
    Settings,
    LogOut,
    House,
    Video,
} from "lucide-react"
import { useUserStore } from "@/stores/useUserStore"

export function AppSidebar() {
    const { pathname } = useLocation()
    const { right } = useRightStore()
    const { clearUser } = useUserStore()
    const navigate = useNavigate()

    const onLogout = () => {
        clearUser()
        navigate("/")
    }

    const sideBars = () => {
        if (right.includes(EManagerMeeting.CREATE_MEETING)) {
            return [
                { name: "Trang\nchủ", icon: House, url: "/dashboard" },
                { name: "Cuộc họp", icon: Video, url: "/create-meet" },
            ]
        }
        return [
            { name: "Trang\nchủ", icon: House, url: "/dashboard" },
        ]
    }

    return (
        <Sidebar
            collapsible="icon"
            className="m-4 h-[calc(100svh-2rem)] rounded-xl overflow-hidden shadow-lg backdrop-blur-xl"
        >
            <SidebarHeader>
                <img
                    src={logoBca}
                    alt="Logo C06 Bộ Công an"
                    className="w-full pt-6 object-contain"
                />
            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarMenu>
                        {sideBars().map((project) => {
                            const isActive = pathname.startsWith(project.url)
                            return (
                                <SidebarMenuItem key={project.name}>
                                    <SidebarMenuButton asChild tooltip={project.name} isActive={isActive}>
                                        <Link to={project.url} className="flex flex-col items-center gap-2">
                                            <project.icon size={30} className="size-5!" />
                                            <p className="text-center">{project.name}</p>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            )
                        })}
                    </SidebarMenu>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild tooltip="Cài đặt" isActive={pathname.startsWith("/settings")}>
                            <Link to="/settings" className="flex flex-col items-center gap-2">
                                <Settings size={30} className="size-5!" />
                                <p className="text-center">Cài đặt</p>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild tooltip="Thoát" onClick={onLogout}>
                            <div className="flex flex-col items-center gap-2">
                                <LogOut size={30} className="size-5!" />
                                <p className="text-center">Thoát</p>
                            </div>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    )
}