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
// import bgMeetingRoom from '@/assets/img/bg_meeting_room_3.jpg'

import '@excalidraw/excalidraw/index.css'
import 'react-simple-keyboard/build/css/index.css';
import SecondScreenPage from './pages/second-screen'
import DeviceIdentificationProvider from './providers/device-identification-provider'

export default function App() {
  const [searchParams] = useSearchParams();

  const isSecondScreen = searchParams.get("isSecondScreen") === "true"

  const appBackgroundStyle: React.CSSProperties = {
    // backgroundImage: `url(${bgMeetingRoom})`,
    backgroundImage: `url(${"https://kamnex.com/wp-content/uploads/2025/09/Bo-thiet-bi-phong-hop-truc-tuyen-hien-dai-day-du-gom-camera-micro-loa-man-hinh-va-MCU.jpg"})`,
    backgroundSize: '100% 100%',
  }

  if (isSecondScreen) {
    return (
      <SecondScreenPage />
    )
  }

  return (
    <div
      className="relative min-h-screen w-screen bg-center bg-no-repeat"
      style={appBackgroundStyle}
    >
      {/* <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" /> */}
      <DeviceIdentificationProvider>
        <VirtualKeyboardProvider>
          <div className="relative z-10">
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
          </div>
        </VirtualKeyboardProvider>
      </DeviceIdentificationProvider>
    </div>
  )
}

