import { NavLink } from 'react-router-dom'
import { useUserStore, useUIStore, useAdminStore, useSuperAdminStore } from '../../store'
import { Avatar, LevelRing, XPBar } from '../ui'
import { levelFromXP, xpForLevel, xpForNextLevel, getLevelTitle } from '../../lib/constants'
import { cn } from '../ui'

const NAV_ITEMS = [
  { path: '/dashboard', icon: '⚡', label: 'Dashboard' },
  { path: '/quests', icon: '🎯', label: 'Quest Map' },
  { path: '/path', icon: '🗺️', label: 'Learning Path' },
  { path: '/leaderboard', icon: '🏆', label: 'Leaderboard' },
  { path: '/profile', icon: '👤', label: 'Profile' },
]

export default function Sidebar() {
  const { profile, progress } = useUserStore()
  const { sidebarCollapsed, toggleSidebar } = useUIStore()
  const { isAdminMode } = useAdminStore()
  const { isSuperAdmin } = useSuperAdminStore()

  if (!profile || !progress) return null

  const level = levelFromXP(progress.totalXP)
  const curXP = progress.totalXP - xpForLevel(level)
  const nextXP = xpForNextLevel(level) - xpForLevel(level)
  const pct = Math.round((curXP / nextXP) * 100)

  return (
    <aside
      className={cn(
        'flex flex-col h-full bg-[#0d1117] border-r border-cyan-400/10 transition-all duration-300 overflow-hidden relative',
        sidebarCollapsed ? 'w-16' : 'w-56'
      )}
    >
      {/* Logo */}
      <div className={cn('flex items-center gap-3 px-4 py-5 border-b border-cyan-400/10', sidebarCollapsed && 'justify-center px-2')}>
        <div className="text-2xl">👾</div>
        {!sidebarCollapsed && (
          <div>
            <div className="font-display text-xs text-cyan-300 leading-tight">AI NEXUS</div>
            <div className="font-mono text-xs text-gray-500">Gaming Engine</div>
          </div>
        )}
      </div>

      {/* User mini-profile */}
      {!sidebarCollapsed && (
        <div className="px-4 py-4 border-b border-cyan-400/10">
          <div className="flex items-center gap-3 mb-3">
            <Avatar seed={profile.avatarSeed} size={36} showRing />
            <div className="min-w-0">
              <div className="text-sm text-white font-medium truncate">{profile.displayName}</div>
              <div className="text-xs text-gray-400 font-mono truncate">{getLevelTitle(level)}</div>
            </div>
          </div>
          <div className="flex items-center gap-2 mb-2">
            <LevelRing level={level} progress={pct} size={32} />
            <XPBar current={curXP} max={nextXP} showLabel={false} height={4} />
          </div>
          <div className="text-xs text-gray-500 font-mono text-center">
            {progress.totalXP.toLocaleString()} total XP
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-1">
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all duration-150',
                isActive
                  ? 'bg-cyan-400/10 text-cyan-300 border border-cyan-400/30'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-white/5',
                sidebarCollapsed && 'justify-center px-2'
              )
            }
          >
            <span className="text-base">{item.icon}</span>
            {!sidebarCollapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
        {isSuperAdmin && (
          <NavLink
            to="/superadmin"
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all duration-150',
                isActive
                  ? 'bg-amber-400/10 text-amber-300 border border-amber-400/30'
                  : 'text-gray-400 hover:text-amber-300 hover:bg-amber-500/5',
                sidebarCollapsed && 'justify-center px-2'
              )
            }
          >
            <span className="text-base">⚡</span>
            {!sidebarCollapsed && <span>Ops Center</span>}
          </NavLink>
        )}
        {isAdminMode && (
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-mono transition-all duration-150',
                isActive
                  ? 'bg-fuchsia-400/10 text-fuchsia-300 border border-fuchsia-400/30'
                  : 'text-gray-400 hover:text-fuchsia-300 hover:bg-fuchsia-500/5',
                sidebarCollapsed && 'justify-center px-2'
              )
            }
          >
            <span className="text-base">🛠️</span>
            {!sidebarCollapsed && <span>Admin</span>}
          </NavLink>
        )}
      </nav>

      {/* Streak */}
      {!sidebarCollapsed && progress.streak.currentStreak > 0 && (
        <div className="px-4 py-3 border-t border-cyan-400/10">
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="text-orange-400 text-base">🔥</span>
            <span className="text-orange-300">{progress.streak.currentStreak} day streak</span>
          </div>
        </div>
      )}

      {/* Collapse toggle */}
      <button
        onClick={toggleSidebar}
        className="absolute top-5 -right-3 bg-[#0d1117] border border-cyan-400/30 rounded-full w-6 h-6 flex items-center justify-center text-cyan-400 text-xs cursor-pointer hover:bg-cyan-400/10 transition-colors"
      >
        {sidebarCollapsed ? '›' : '‹'}
      </button>
    </aside>
  )
}
