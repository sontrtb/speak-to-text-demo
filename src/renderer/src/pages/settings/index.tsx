import { Outlet } from 'react-router-dom'
import { Separator } from '@/components/ui/separator'
import { Main } from '@/components/layout/main'
import SidebarNav from '@/components/layout/sidebar-mini/sidebar-nav'
import { KeyRound, ScanFace, UserRound } from 'lucide-react'
import Title from '@/components/ui/title'
import { Card, CardContent } from '@/components/ui/card'

export default function Settings() {
  return (
    <Main fixed>
      <Card>
        <CardContent>
          <Title>Cài đặt tài khoản</Title>
          <Separator className='my-4' />
          <div className='flex flex-1 flex-col space-y-2 overflow-hidden md:space-y-2 lg:flex-row lg:space-y-0 lg:space-x-12'>
            <aside className='top-0 lg:sticky lg:w-1/5'>
              <SidebarNav items={sidebarNavItems} />
            </aside>
            <div className='flex w-full overflow-y-hidden p-1'>
              <Outlet />
            </div>
          </div>
        </CardContent>
      </Card>
    </Main>
  )
}

const sidebarNavItems = [
  {
    title: 'Trang cá nhân',
    icon: <UserRound size={18} />,
    href: '/settings',
  },
  {
    title: 'Đổi mật khẩu',
    icon: <KeyRound size={18} />,
    href: '/settings/change-password',
  },
  {
    title: 'Xác thực khuôn mặt',
    icon: <ScanFace size={18} />,
    href: '/settings/face-id',
  },
]
