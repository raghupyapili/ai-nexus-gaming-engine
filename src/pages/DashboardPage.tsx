import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useUserStore, useQuestStore, useLeaderboardStore } from '../store'
import { levelFromXP, xpForLevel, xpForNextLevel, getLevelTitle, TOPICS, PERSONA_LABELS, DIFFICULTY_META } from '../lib/constants'
import { BADGES } from '../data/badges'
import { NeonCard, XPBar, LevelRing, StatCard, DifficultyBadge, Avatar, NeonButton } from '../components/ui'
import type { Quest } from '../types'

export default function DashboardPage() {
  const navigate = useNavigate()
  const { profile, progress } = useUserStore()
  const { quests } = useQuestStore()
  const { entries } = useLeaderboardStore()

  if (!profile || !progress) return null

  const level = levelFromXP(progress.totalXP)
  const curXP = progress.totalXP - xpForLevel(level)
  const nextXP = xpForNextLevel(level) - xpForLevel(level)
  const pct = Math.round((curXP / nextXP) * 100)

  // Recommended quests: not completed, matching persona, ordered by difficulty
  const recommended: Quest[] = quests
    .filter(q => q.isActive && !progress.completedQuestIds.includes(q.id))
    .filter(q => ['required', 'recommended'].includes(q.personaRelevance[profile.persona]))
    .slice(0, 3)

  // Top 5 leaderboard
  const top5 = [...entries].sort((a, b) => b.xp - a.xp).slice(0, 5)

  // Earned badges
  const earnedBadges = BADGES.filter(b => progress.earnedBadgeIds.includes(b.id)).slice(0, 4)

  // Topic progress
  const topicProgress = TOPICS.map(t => {
    const topicQuests = quests.filter(q => q.topicId === t.id && q.isActive)
    const done = topicQuests.filter(q => progress.completedQuestIds.includes(q.id)).length
    return { ...t, done, total: topicQuests.length, xp: progress.topicXP[t.id] ?? 0 }
  })

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative bg-gradient-to-r from-[#0d1117] via-[#111827] to-[#0d1117] border border-cyan-400/20 rounded-2xl p-6 mb-6 overflow-hidden"
      >
        <div className="absolute inset-0 bg-grid opacity-30" />
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <LevelRing level={level} progress={pct} size={96} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-1">
              <h1 className="font-display text-2xl font-bold text-white">
                Welcome back, {profile.displayName}
              </h1>
              {progress.streak.currentStreak > 0 && (
                <span className="text-sm px-2 py-0.5 bg-orange-500/15 border border-orange-500/30 rounded-full text-orange-300 font-mono">
                  🔥 {progress.streak.currentStreak}d
                </span>
              )}
            </div>
            <div className="text-gray-400 font-mono text-sm mb-3">
              {getLevelTitle(level)} · Level {level} · {PERSONA_LABELS[profile.persona]}
            </div>
            <XPBar current={curXP} max={nextXP} showLabel height={8} />
            <div className="text-xs text-gray-500 font-mono mt-1">{progress.totalXP.toLocaleString()} total XP</div>
          </div>
          <div className="hidden lg:flex flex-col items-end gap-2 text-right">
            <div className="text-3xl font-display font-bold text-cyan-400">{progress.completedQuestIds.length}</div>
            <div className="text-xs text-gray-400 font-mono">Quests Complete</div>
            <div className="text-3xl font-display font-bold text-purple-400">{progress.earnedBadgeIds.length}</div>
            <div className="text-xs text-gray-400 font-mono">Badges Earned</div>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard icon="⚡" label="Weekly XP" value={progress.weeklyXP.toLocaleString()} color="#ffd700" />
            <StatCard icon="🔥" label="Streak" value={`${progress.streak.currentStreak}d`} color="#ff6a00" />
            <StatCard icon="✅" label="Quests Done" value={progress.completedQuestIds.length} color="#00ff88" />
            <StatCard icon="🏅" label="Badges" value={progress.earnedBadgeIds.length} color="#9945ff" />
          </div>

          {/* Recommended quests */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-base text-white font-semibold">Recommended Quests</h2>
              <NeonButton onClick={() => navigate('/quests')} variant="ghost" size="sm">View All →</NeonButton>
            </div>
            <div className="space-y-3">
              {recommended.length === 0 ? (
                <div className="text-center py-8 text-gray-500 font-mono text-sm border border-white/5 rounded-xl">
                  🎉 You've completed all recommended quests! Check the full Quest Map.
                </div>
              ) : recommended.map((q, i) => {
                const topic = TOPICS.find(t => t.id === q.topicId)!
                const diff = DIFFICULTY_META[q.difficulty]
                return (
                  <motion.div
                    key={q.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <NeonCard
                      glowColor={q.topicId === 'gen_ai' ? 'purple' : q.topicId === 'agent_building' ? 'cyan' : q.topicId === 'mcp' ? 'green' : 'orange'}
                      hover
                      onClick={() => navigate(`/quests/${q.id}`)}
                      className="group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center text-lg flex-shrink-0"
                            style={{ background: `${topic.color}15`, border: `1px solid ${topic.color}40` }}
                          >
                            {topic.icon}
                          </div>
                          <div className="min-w-0">
                            <div className="font-display text-sm font-medium text-white group-hover:text-cyan-300 transition-colors truncate">{q.title}</div>
                            <div className="flex items-center gap-2 mt-1">
                              <DifficultyBadge difficulty={q.difficulty} />
                              <span className="text-xs text-gray-400 font-mono">~{q.estimatedMinutes}m</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 ml-4 flex-shrink-0">
                          <div className="text-right">
                            <div className="text-sm font-display font-bold" style={{ color: diff.color }}>+{q.xpReward} XP</div>
                            {q.bonusXP > 0 && <div className="text-xs text-yellow-500">+{q.bonusXP} bonus</div>}
                          </div>
                          <span className="text-gray-400 group-hover:text-cyan-300 transition-colors">›</span>
                        </div>
                      </div>
                    </NeonCard>
                  </motion.div>
                )
              })}
            </div>
          </div>

          {/* Topic progress */}
          <div>
            <h2 className="font-display text-base text-white font-semibold mb-3">Topic Progress</h2>
            <div className="grid grid-cols-2 gap-3">
              {topicProgress.map(t => (
                <NeonCard key={t.id} className="cursor-pointer hover:opacity-90 transition-opacity" onClick={() => navigate(`/quests?topic=${t.id}`)}>
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xl">{t.icon}</span>
                    <div>
                      <div className="text-sm font-display text-white">{t.label}</div>
                      <div className="text-xs text-gray-400 font-mono">{t.done}/{t.total} quests</div>
                    </div>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${t.total > 0 ? Math.round((t.done / t.total) * 100) : 0}%`,
                        background: t.color,
                        boxShadow: `0 0 8px ${t.color}80`,
                      }}
                    />
                  </div>
                  <div className="text-xs text-gray-400 font-mono mt-1">{t.xp.toLocaleString()} XP earned</div>
                </NeonCard>
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Mini Leaderboard */}
          <NeonCard glowColor="cyan">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base text-white font-semibold">Leaderboard</h2>
              <NeonButton onClick={() => navigate('/leaderboard')} variant="ghost" size="sm">Full →</NeonButton>
            </div>
            <div className="space-y-2">
              {top5.map((entry, i) => {
                const isMe = entry.userId === profile.id
                const medals = ['🥇', '🥈', '🥉', '4', '5']
                return (
                  <div
                    key={entry.userId}
                    className="flex items-center gap-3 p-2 rounded-lg transition-colors"
                    style={isMe ? { background: 'rgba(0,255,255,0.08)', border: '1px solid rgba(0,255,255,0.2)' } : {}}
                  >
                    <span className="text-sm w-6 text-center font-mono">
                      {i < 3 ? medals[i] : <span className="text-gray-500">{i+1}</span>}
                    </span>
                    <Avatar seed={entry.avatarSeed} size={28} />
                    <div className="flex-1 min-w-0">
                      <div className={`text-xs font-mono truncate ${isMe ? 'text-cyan-300' : 'text-gray-300'}`}>
                        {entry.displayName}{isMe ? ' (you)' : ''}
                      </div>
                    </div>
                    <div className="text-xs font-display font-bold text-yellow-400">{entry.xp.toLocaleString()}</div>
                  </div>
                )
              })}
            </div>
          </NeonCard>

          {/* Recent Badges */}
          <NeonCard glowColor="purple">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base text-white font-semibold">Recent Badges</h2>
              <NeonButton onClick={() => navigate('/profile')} variant="ghost" size="sm">All →</NeonButton>
            </div>
            {earnedBadges.length === 0 ? (
              <div className="text-center py-4 text-gray-500 font-mono text-xs">
                Complete your first quest to earn badges!
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {earnedBadges.map(b => (
                  <div
                    key={b.id}
                    className="flex flex-col items-center gap-1 p-3 rounded-lg border text-center"
                    style={{ borderColor: `${b.glowColor}30`, background: `${b.glowColor}08` }}
                  >
                    <span className="text-2xl">{b.icon}</span>
                    <span className="text-xs font-mono" style={{ color: b.glowColor }}>{b.name}</span>
                  </div>
                ))}
              </div>
            )}
          </NeonCard>

          {/* Daily challenge CTA */}
          <div
            className="rounded-2xl p-5 border relative overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
            style={{ background: 'linear-gradient(135deg, #0d1117, #1a0d1a)', borderColor: 'rgba(255,0,255,0.3)' }}
            onClick={() => navigate('/quests')}
          >
            <div className="absolute inset-0 holographic opacity-30" />
            <div className="relative">
              <div className="text-2xl mb-2">🎯</div>
              <div className="font-display text-sm text-white font-bold mb-1">Daily Challenge</div>
              <div className="text-xs text-gray-400 font-mono mb-3">New quests unlock every 24h. Don't break your streak!</div>
              <NeonButton variant="magenta" size="sm" fullWidth>Start Quest →</NeonButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
