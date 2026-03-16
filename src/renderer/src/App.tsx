import { Routes, Route, useSearchParams } from 'react-router-dom'
import HomePage from '@/pages/home'
import { SignIn } from '@/pages/sign-in'
import DashboardPage from '@/pages/dashboard'
import CreateMeet from '@/pages/create-meet'
import Settings from '@/pages/settings'
import SettingsProfile from '@/pages/settings/profile'
import ChangePassword from '@/pages/settings/change-password'
import FaceId from '@/pages/settings/face-id'
import MettingRoom from '@/pages/metting-room'
import AuthenticatedLayout from '@/layouts/authenticated-layout'
import SidebarLayout from '@/layouts/sidebar-layout'
import { VirtualKeyboardProvider } from '@/providers/virtual-keyboard-provider'

import '@excalidraw/excalidraw/index.css'
import 'react-simple-keyboard/build/css/index.css';
import { useEffect } from 'react'
import SecondScreenPage from './pages/second-screen'

export default function App() {
  const [searchParams] = useSearchParams();

  console.log("searchParams", searchParams)

  const isSecondScreen = searchParams.get("isSecondScreen") === "true"

  useEffect(() => {
    const getDeviceId = async () => {
      const id = await window.device?.getId();
      console.log("ididid", id);
    }
    getDeviceId()
  }, [])

  if (isSecondScreen) {
    return (
      <SecondScreenPage />
    )
  }

  return (
    <VirtualKeyboardProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/sign-in" element={<SignIn />} />

        <Route element={<AuthenticatedLayout />}>
          <Route element={<SidebarLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/create-meet" element={<CreateMeet />} />
            <Route path="/settings" element={<Settings />}>
              <Route index element={<SettingsProfile />} />
              <Route path="change-password" element={<ChangePassword />} />
              <Route path="face-id" element={<FaceId />} />
            </Route>
          </Route>

          <Route path="/meeting-room/:id" element={<MettingRoom />} />
        </Route>
      </Routes>
    </VirtualKeyboardProvider>
  )
}

