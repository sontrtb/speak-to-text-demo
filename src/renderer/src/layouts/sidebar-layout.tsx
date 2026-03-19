import { Outlet } from 'react-router-dom'
import { AppSidebar } from '@/components/app-sidebar'
import { SidebarProvider } from '@/components/ui/sidebar'
import LogoutDetectorProvider from '@/providers/logout-detector-provider'

export default function SidebarLayout() {
    return (
        <LogoutDetectorProvider>
            <SidebarProvider>
                <AppSidebar />
                <main className="flex flex-col flex-1 min-w-0 pl-4">
                    <Outlet />
                </main>
            </SidebarProvider>
        </LogoutDetectorProvider>
    )
}
