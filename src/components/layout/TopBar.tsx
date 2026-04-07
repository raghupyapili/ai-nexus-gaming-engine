import { useUserStore } from '../../store'
import { levelFromXP, getLevelTitle } from '../../lib/constants'
import { Avatar } from '../ui'
import { useNavigate } from 'react-router-dom'

export default function TopBar() {
  const { profile, progress } = useUserStore()
  const navigate = useNavigate()

  if (!profile || !progress) return null

  const level = levelFromXP(progress.totalXP)

  return (
    <header className="h-14 bg-[#0d1117] border-b border-cyan-400/10 flex items-center justify-between px-6 flex-shrink-0">
      <div className="flex items-center gap-4">
        {/* Weekly XP */}
        <div className="flex items-center gap-1.5 text-xs font-mono">
          <span className="text-yellow-400">⚡</span>
          <span className="text-yellow-300">{progress.weeklyXP.toLocaleString()}</span>
          <span className="text-gray-500">WK XP</span>
        </div>
        {/* Streak */}
        {progress.streak.currentStreak > 0 && (
          <div className="flex items-center gap-1.5 text-xs font-mono">
            <span className="text-orange-400">🔥</span>
            <span className="text-orange-300">{progress.streak.currentStreak}d</span>
          </div>
        )}
        {/* Quests done */}
        <div className="flex items-center gap-1.5 text-xs font-mono">
          <span className="text-green-400">✅</span>
          <span className="text-green-300">{progress.completedQuestIds.length}</span>
          <span className="text-gray-500">Quests</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Level badge */}
        <div className="hidden sm:flex items-center gap-2 bg-cyan-400/10 border border-cyan-400/30 rounded-full px-3 py-1">
          <span className="text-cyan-400 text-xs font-display font-bold">LVL {level}</span>
          <span className="text-gray-400 text-xs font-mono">{getLevelTitle(level)}</span>
        </div>

        {/* Total XP */}
        <div className="flex items-center gap-1.5 text-xs font-mono">
          <span className="text-purple-400">💎</span>
          <span className="text-purple-300 font-bold">{progress.totalXP.toLocaleString()}</span>
          <span className="text-gray-500">XP</span>
        </div>

        {/* Avatar */}
        <button onClick={() => navigate('/profile')} className="cursor-pointer hover:opacity-80 transition-opacity">
          <Avatar seed={profile.avatarSeed} size={32} showRing />
        </button>
      </div>
    </header>
  )
}
