import { useState } from 'react'
import { motion } from 'framer-motion'
import { useUserStore, useLeaderboardStore } from '../store'
import { TOPICS, PERSONA_LABELS, PERSONA_ICONS, RARITY_META } from '../lib/constants'
import { BADGES } from '../data/badges'
import { Avatar, NeonCard } from '../components/ui'
import type { LeaderboardScope, TopicId } from '../types'

export default function LeaderboardPage() {
  const { profile, progress } = useUserStore()
  const { entries, scope, setScope } = useLeaderboardStore()
  const [topicFilter, setTopicFilter] = useState<TopicId | 'all'>('all')

  // Sort and rank entries, inject current user if not present
  const allEntries = [...entries]
  if (profile && progress) {
    const exists = allEntries.find(e => e.userId === profile.id)
    if (!exists) {
      allEntries.push({
        userId: profile.id,
        displayName: profile.displayName,
        persona: profile.persona,
        department: profile.department,
        avatarSeed: profile.avatarSeed,
        xp: scope === 'weekly' ? progress.weeklyXP : progress.totalXP,
        level: progress.level,
        rank: 0,
        delta: 0,
        completedQuestCount: progress.completedQuestIds.length,
        streak: progress.streak.currentStreak,
      })
    }
  }

  const sorted = allEntries
    .map(e => ({
      ...e,
      xp: scope === 'weekly' ? e.xp * 0.3 : e.xp, // weekly approximation for seeds
    }))
    .sort((a, b) => b.xp - a.xp)
    .map((e, i) => ({ ...e, rank: i + 1 }))

  const top3 = sorted.slice(0, 3)
  const rest = sorted.slice(3)

  const myEntry = sorted.find(e => e.userId === profile?.id)

  const DEPT_COLORS: Record<string, string> = {
    engineering: '#00ffff',
    platform: '#00ff88',
    operations: '#ff6a00',
    product: '#9945ff',
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-white mb-1">Leaderboard</h1>
        <p className="text-gray-400 font-mono text-sm">Compete with your colleagues across all AI topics</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-8">
        <div className="flex bg-[#111827] border border-white/10 rounded-lg overflow-hidden">
          {(['all_time', 'weekly'] as LeaderboardScope[]).map(s => (
            <button
              key={s}
              onClick={() => setScope(s)}
              className="px-4 py-2 text-sm font-mono transition-all cursor-pointer"
              style={scope === s
                ? { background: 'rgba(0,255,255,0.1)', color: '#00ffff', borderRight: '1px solid rgba(0,255,255,0.2)' }
                : { color: '#6b7280' }
              }
            >
              {s === 'all_time' ? 'All Time' : 'This Week'}
            </button>
          ))}
        </div>

        <div className="flex bg-[#111827] border border-white/10 rounded-lg overflow-hidden">
          <button
            onClick={() => setTopicFilter('all')}
            className="px-4 py-2 text-sm font-mono transition-all cursor-pointer"
            style={topicFilter === 'all' ? { background: 'rgba(0,255,255,0.1)', color: '#00ffff' } : { color: '#6b7280' }}
          >
            🌐 All Topics
          </button>
          {TOPICS.map(t => (
            <button
              key={t.id}
              onClick={() => setTopicFilter(t.id)}
              className="px-3 py-2 text-sm font-mono transition-all cursor-pointer"
              style={topicFilter === t.id ? { background: `${t.color}20`, color: t.color } : { color: '#6b7280' }}
            >
              {t.icon}
            </button>
          ))}
        </div>
      </div>

      {/* Podium — Top 3 */}
      <div className="flex items-end justify-center gap-4 mb-8">
        {[top3[1], top3[0], top3[2]].filter(Boolean).map((entry, i) => {
          const podiumPos = i === 0 ? 2 : i === 1 ? 1 : 3
          const heights = { 1: 'h-32', 2: 'h-24', 3: 'h-20' }
          const medals = { 1: '🥇', 2: '🥈', 3: '🥉' }
          const colors = { 1: '#ffd700', 2: '#c0c0c0', 3: '#cd7f32' }
          const glows = { 1: 'rgba(255,215,0,0.3)', 2: 'rgba(192,192,192,0.2)', 3: 'rgba(205,127,50,0.2)' }
          const isMe = entry.userId === profile?.id

          return (
            <motion.div
              key={entry.userId}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15 }}
              className="flex flex-col items-center gap-2 flex-1 max-w-40"
            >
              {/* Avatar + name */}
              <div className="flex flex-col items-center gap-1 mb-2">
                <div className="relative">
                  <Avatar seed={entry.avatarSeed} size={podiumPos === 1 ? 56 : 44} showRing />
                  <span className="absolute -top-2 -right-2 text-lg">{medals[podiumPos as 1|2|3]}</span>
                </div>
                <div className="text-xs font-mono text-center max-w-full truncate px-2" style={{ color: isMe ? '#00ffff' : '#e8e8f0' }}>
                  {entry.displayName}{isMe ? ' ★' : ''}
                </div>
                <div className="text-sm font-display font-bold" style={{ color: colors[podiumPos as 1|2|3] }}>
                  {entry.xp.toLocaleString()} XP
                </div>
              </div>

              {/* Podium block */}
              <div
                className={`w-full ${heights[podiumPos as 1|2|3]} rounded-t-xl flex items-end justify-center pb-3 border-t border-l border-r`}
                style={{
                  background: `linear-gradient(to top, ${colors[podiumPos as 1|2|3]}20, transparent)`,
                  borderColor: `${colors[podiumPos as 1|2|3]}40`,
                  boxShadow: `0 -4px 20px ${glows[podiumPos as 1|2|3]}`,
                }}
              >
                <span className="font-display text-2xl font-black" style={{ color: colors[podiumPos as 1|2|3] }}>
                  {podiumPos}
                </span>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Your rank callout */}
      {myEntry && myEntry.rank > 3 && (
        <div className="bg-cyan-400/10 border border-cyan-400/30 rounded-xl p-3 mb-4 flex items-center gap-3">
          <span className="text-cyan-400 font-display font-bold">#{myEntry.rank}</span>
          <Avatar seed={profile!.avatarSeed} size={28} />
          <span className="text-cyan-300 text-sm font-mono">Your current rank — {myEntry.xp.toLocaleString()} XP</span>
        </div>
      )}

      {/* Full table */}
      <NeonCard glowColor="cyan" className="overflow-hidden p-0">
        {/* Table header */}
        <div className="grid grid-cols-12 gap-2 px-4 py-3 border-b border-white/10 text-xs text-gray-500 font-mono uppercase tracking-wider">
          <div className="col-span-1">Rank</div>
          <div className="col-span-5">Operator</div>
          <div className="col-span-2 text-right">XP</div>
          <div className="col-span-1 text-center">Lvl</div>
          <div className="col-span-1 text-center">🔥</div>
          <div className="col-span-2 text-right">Quests</div>
        </div>

        {/* Rows */}
        <div className="divide-y divide-white/5">
          {sorted.map((entry, i) => {
            const isMe = entry.userId === profile?.id
            const topBadge = entry.topBadgeId ? BADGES.find(b => b.id === entry.topBadgeId) : null
            const deltaColor = entry.delta > 0 ? '#00ff88' : entry.delta < 0 ? '#ff4466' : '#6b7280'

            return (
              <motion.div
                key={entry.userId}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: Math.min(i, 10) * 0.03 }}
                className="grid grid-cols-12 gap-2 px-4 py-3 items-center transition-colors hover:bg-white/2"
                style={isMe ? { background: 'rgba(0,255,255,0.05)' } : {}}
              >
                {/* Rank */}
                <div className="col-span-1 flex items-center gap-1">
                  <span className="font-display font-bold text-sm" style={{
                    color: entry.rank === 1 ? '#ffd700' : entry.rank === 2 ? '#c0c0c0' : entry.rank === 3 ? '#cd7f32' : '#6b7280'
                  }}>
                    {entry.rank}
                  </span>
                  {entry.delta !== 0 && (
                    <span className="text-xs" style={{ color: deltaColor }}>
                      {entry.delta > 0 ? `↑${entry.delta}` : `↓${Math.abs(entry.delta)}`}
                    </span>
                  )}
                </div>

                {/* Operator */}
                <div className="col-span-5 flex items-center gap-2 min-w-0">
                  <Avatar seed={entry.avatarSeed} size={28} />
                  <div className="min-w-0">
                    <div className={`text-sm font-mono truncate ${isMe ? 'text-cyan-300 font-bold' : 'text-gray-200'}`}>
                      {entry.displayName}{isMe ? ' ★' : ''}
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <span
                        className="text-xs px-1.5 py-0.5 rounded font-mono"
                        style={{
                          background: `${DEPT_COLORS[entry.department] ?? '#6b7280'}15`,
                          color: DEPT_COLORS[entry.department] ?? '#6b7280',
                        }}
                      >
                        {PERSONA_ICONS[entry.persona]} {PERSONA_LABELS[entry.persona]}
                      </span>
                      {topBadge && (
                        <span
                          className="text-xs px-1 rounded"
                          style={{
                            color: RARITY_META[topBadge.rarity]?.color,
                          }}
                          title={topBadge.name}
                        >
                          {topBadge.icon}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* XP */}
                <div className="col-span-2 text-right font-display font-bold text-sm text-yellow-400">
                  {entry.xp.toLocaleString()}
                </div>

                {/* Level */}
                <div className="col-span-1 text-center">
                  <span className="text-xs font-mono text-purple-300">Lv.{entry.level}</span>
                </div>

                {/* Streak */}
                <div className="col-span-1 text-center">
                  {entry.streak > 0 ? (
                    <span className="text-xs font-mono text-orange-400">🔥{entry.streak}</span>
                  ) : (
                    <span className="text-xs text-gray-600">—</span>
                  )}
                </div>

                {/* Quests */}
                <div className="col-span-2 text-right text-xs font-mono text-gray-400">
                  {entry.completedQuestCount} quests
                </div>
              </motion.div>
            )
          })}
        </div>
      </NeonCard>
    </div>
  )
}
