import { Outlet, Navigate } from 'react-router-dom'
import { useUserStore } from '../../store'
import Sidebar from './Sidebar'
import TopBar from './TopBar'
import BadgeUnlockOverlay from '../game/BadgeUnlockOverlay'
import XPPopup from '../game/XPPopup'

export default function RootLayout() {
  const { profile } = useUserStore()
  if (!profile) return <Navigate to="/onboarding" replace />

  return (
    <div className="flex h-screen bg-[#0a0a0f] overflow-hidden">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0">
        <TopBar />
        <main className="flex-1 overflow-y-auto bg-grid">
          <Outlet />
        </main>
      </div>
      <BadgeUnlockOverlay />
      <XPPopup />
    </div>
  )
}
