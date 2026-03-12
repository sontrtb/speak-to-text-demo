import { Outlet } from 'react-router-dom'
import { AppSidebar } from '@/components/app-sidebar'
import { SidebarProvider } from '@/components/ui/sidebar'

export default function SidebarLayout() {
    return (
        <SidebarProvider>
            <AppSidebar />
            <main className="flex flex-col flex-1 min-w-0">
                <Outlet />
            </main>
        </SidebarProvider>
    )
}
