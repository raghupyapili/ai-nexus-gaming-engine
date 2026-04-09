import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useUserStore, useAdminStore, useSuperAdminStore } from '../store'
import { BADGES } from '../data/badges'
import { TOPICS, levelFromXP, xpForLevel, xpForNextLevel, getLevelTitle, PERSONA_LABELS, RARITY_META } from '../lib/constants'
import { Avatar, LevelRing, XPBar, NeonCard, NeonButton, DifficultyBadge } from '../components/ui'
import { useState } from 'react'

export default function ProfilePage() {
  const navigate = useNavigate()
  const { profile, progress, resetProfile } = useUserStore()
  const { isAdminMode, toggleAdminMode } = useAdminStore()
  const { isSuperAdmin, unlock: unlockSuperAdmin, lock: lockSuperAdmin } = useSuperAdminStore()
  const [adminPw, setAdminPw] = useState('')
  const [adminError, setAdminError] = useState(false)
  const [superPw, setSuperPw] = useState('')
  const [superError, setSuperError] = useState(false)
  const [showReset, setShowReset] = useState(false)

  if (!profile || !progress) return null

  const level = levelFromXP(progress.totalXP)
  const curXP = progress.totalXP - xpForLevel(level)
  const nextXP = xpForNextLevel(level) - xpForLevel(level)
  const pct = Math.round((curXP / nextXP) * 100)

  const earnedBadges = BADGES.filter(b => progress.earnedBadgeIds.includes(b.id))
  const lockedBadges = BADGES.filter(b => !progress.earnedBadgeIds.includes(b.id))

  // Build streak calendar (last 35 days)
  const today = new Date()
  const calDays: { date: string; active: boolean }[] = []
  for (let i = 34; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const iso = d.toISOString().split('T')[0]
    calDays.push({ date: iso, active: progress.streak.activityDates.includes(iso) })
  }

  const handleAdminLogin = () => {
    const ok = toggleAdminMode(adminPw)
    if (!ok) setAdminError(true)
    else { setAdminError(false); setAdminPw('') }
  }

  const handleSuperAdminLogin = () => {
    const ok = unlockSuperAdmin(superPw)
    if (!ok) setSuperError(true)
    else { setSuperError(false); setSuperPw('') }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left: Profile card */}
        <div className="space-y-4">
          {/* Identity */}
          <NeonCard glowColor="cyan">
            <div className="flex flex-col items-center gap-4 py-4">
              <div className="relative">
                <Avatar seed={profile.avatarSeed} size={80} showRing />
                {progress.streak.currentStreak > 0 && (
                  <div className="absolute -bottom-1 -right-1 bg-orange-500 rounded-full w-6 h-6 flex items-center justify-center text-xs">
                    🔥
                  </div>
                )}
              </div>
              <div className="text-center">
                <h1 className="font-display text-xl text-white font-bold">{profile.displayName}</h1>
                <div className="text-xs text-gray-400 font-mono">{getLevelTitle(level)}</div>
                <div className="text-xs text-gray-500 font-mono mt-1">
                  {PERSONA_LABELS[profile.persona]} · {profile.department}
                </div>
              </div>
              <LevelRing level={level} progress={pct} size={80} />
              <div className="w-full">
                <XPBar current={curXP} max={nextXP} showLabel height={6} />
              </div>
            </div>
          </NeonCard>

          {/* Stats */}
          <NeonCard>
            <h3 className="font-display text-sm text-white mb-3">Stats</h3>
            <div className="space-y-2 text-xs font-mono">
              {[
                { l: 'Total XP', v: progress.totalXP.toLocaleString(), c: '#ffd700' },
                { l: 'Weekly XP', v: progress.weeklyXP.toLocaleString(), c: '#00ffff' },
                { l: 'Level', v: level.toString(), c: '#9945ff' },
                { l: 'Quests Done', v: progress.completedQuestIds.length.toString(), c: '#00ff88' },
                { l: 'Current Streak', v: `${progress.streak.currentStreak}d`, c: '#ff6a00' },
                { l: 'Longest Streak', v: `${progress.streak.longestStreak}d`, c: '#ff6a00' },
                { l: 'Badges Earned', v: earnedBadges.length.toString(), c: '#ffd700' },
              ].map(s => (
                <div key={s.l} className="flex justify-between">
                  <span className="text-gray-400">{s.l}</span>
                  <span style={{ color: s.c }} className="font-bold">{s.v}</span>
                </div>
              ))}
            </div>
          </NeonCard>

          {/* Topic XP breakdown */}
          <NeonCard>
            <h3 className="font-display text-sm text-white mb-3">Topic XP</h3>
            {TOPICS.map(t => {
              const xp = progress.topicXP[t.id] ?? 0
              const maxXP = 2000
              return (
                <div key={t.id} className="mb-3">
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span style={{ color: t.color }}>{t.icon} {t.label}</span>
                    <span className="text-gray-400">{xp} XP</span>
                  </div>
                  <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(100, (xp / maxXP) * 100)}%`,
                        background: t.color,
                        boxShadow: `0 0 6px ${t.color}80`,
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </NeonCard>
        </div>

        {/* Right: Badges + streak */}
        <div className="lg:col-span-2 space-y-6">
          {/* Streak calendar */}
          <NeonCard glowColor="orange">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-base text-white font-semibold">Activity Streak</h3>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-orange-400 text-xl">🔥</span>
                <span className="font-display font-bold text-orange-300">{progress.streak.currentStreak} days</span>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1 mb-2">
              {['M','T','W','T','F','S','S'].map((d, i) => (
                <div key={i} className="text-center text-xs text-gray-500 font-mono">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {calDays.map((day) => (
                <motion.div
                  key={day.date}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="aspect-square rounded"
                  style={day.active
                    ? { background: '#ff6a00', boxShadow: '0 0 6px rgba(255,106,0,0.5)' }
                    : { background: 'rgba(255,255,255,0.06)' }
                  }
                  title={day.date}
                />
              ))}
            </div>
            <div className="flex items-center gap-2 mt-3 text-xs font-mono text-gray-400">
              <div className="w-3 h-3 rounded" style={{ background: '#ff6a00' }} />Active
              <div className="w-3 h-3 rounded" style={{ background: 'rgba(255,255,255,0.06)' }} />Inactive
              <span className="ml-auto">Longest: {progress.streak.longestStreak}d</span>
            </div>
          </NeonCard>

          {/* Earned Badges */}
          <NeonCard glowColor="purple">
            <h3 className="font-display text-base text-white font-semibold mb-4">
              Badges ({earnedBadges.length}/{BADGES.length})
            </h3>
            {earnedBadges.length === 0 ? (
              <div className="text-center py-8 text-gray-500 font-mono text-sm">
                Complete quests to earn badges!
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-4">
                {earnedBadges.map(b => (
                  <motion.div
                    key={b.id}
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    className="flex flex-col items-center gap-1 p-3 rounded-xl border text-center cursor-default"
                    style={{
                      borderColor: `${b.glowColor}40`,
                      background: `${b.glowColor}08`,
                      boxShadow: `0 0 12px ${b.glowColor}15`,
                    }}
                    title={b.description}
                  >
                    <span className="text-3xl" style={{ filter: `drop-shadow(0 0 8px ${b.glowColor})` }}>{b.icon}</span>
                    <span className="text-xs font-mono leading-tight text-center" style={{ color: b.glowColor }}>{b.name}</span>
                    <span
                      className="text-xs px-1.5 rounded font-mono"
                      style={{
                        color: RARITY_META[b.rarity]?.color,
                        background: `${RARITY_META[b.rarity]?.color}15`,
                      }}
                    >
                      {b.rarity}
                    </span>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Locked badges */}
            {lockedBadges.length > 0 && (
              <>
                <div className="text-xs text-gray-500 font-mono mb-3">Locked badges:</div>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {lockedBadges.map(b => (
                    <div
                      key={b.id}
                      className="flex flex-col items-center gap-1 p-2 rounded-lg border border-white/5 text-center opacity-40"
                      title={b.description}
                    >
                      <span className="text-2xl grayscale">{b.icon}</span>
                      <span className="text-xs font-mono text-gray-600 leading-tight">{b.name}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </NeonCard>

          {/* Admin & Settings */}
          <NeonCard>
            <h3 className="font-display text-base text-white font-semibold mb-4">Settings</h3>
            <div className="space-y-3">
              {!isAdminMode ? (
                <div className="flex gap-2">
                  <input
                    type="password"
                    placeholder="Admin password..."
                    value={adminPw}
                    onChange={e => { setAdminPw(e.target.value); setAdminError(false) }}
                    className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-purple-400 placeholder-gray-600"
                    onKeyDown={e => e.key === 'Enter' && handleAdminLogin()}
                  />
                  <NeonButton onClick={handleAdminLogin} variant="ghost" size="sm">🛠️ Admin</NeonButton>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs font-mono text-purple-300">
                  <span>🛠️ Admin mode active</span>
                  <NeonButton onClick={() => navigate('/admin')} variant="ghost" size="sm">Open Admin →</NeonButton>
                </div>
              )}
              {adminError && <div className="text-xs text-red-400 font-mono">Incorrect password</div>}

              {/* Super Admin */}
              <div className="border-t border-white/10 pt-3">
                <div className="text-xs text-amber-500/60 font-mono mb-2 tracking-wider uppercase">Super Admin</div>
                {!isSuperAdmin ? (
                  <div className="space-y-1.5">
                    <div className="flex gap-2">
                      <input
                        type="password"
                        placeholder="Super Admin password..."
                        value={superPw}
                        onChange={e => { setSuperPw(e.target.value); setSuperError(false) }}
                        className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-amber-400 placeholder-gray-600"
                        onKeyDown={e => e.key === 'Enter' && handleSuperAdminLogin()}
                      />
                      <NeonButton onClick={handleSuperAdminLogin} variant="ghost" size="sm">⚡ Nexus</NeonButton>
                    </div>
                    {superError && <div className="text-xs text-red-400 font-mono">Incorrect password</div>}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs font-mono text-amber-400">
                    <span>⚡ Nexus Ops active</span>
                    <NeonButton onClick={() => navigate('/superadmin')} variant="ghost" size="sm">Open →</NeonButton>
                    <NeonButton onClick={lockSuperAdmin} variant="danger" size="sm">Lock</NeonButton>
                  </div>
                )}
              </div>

              <div className="border-t border-white/10 pt-3">
                {!showReset ? (
                  <NeonButton onClick={() => setShowReset(true)} variant="danger" size="sm">
                    Reset Profile
                  </NeonButton>
                ) : (
                  <div className="space-y-2">
                    <div className="text-xs text-red-300 font-mono">⚠️ This will delete all progress. Are you sure?</div>
                    <div className="flex gap-2">
                      <NeonButton onClick={() => { resetProfile(); navigate('/onboarding') }} variant="danger" size="sm">
                        Yes, Reset
                      </NeonButton>
                      <NeonButton onClick={() => setShowReset(false)} variant="ghost" size="sm">Cancel</NeonButton>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </NeonCard>
        </div>
      </div>
    </div>
  )
}
