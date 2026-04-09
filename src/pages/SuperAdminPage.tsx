import { useState } from 'react'
import { useSuperAdminStore, useLeaderboardStore, useQuestStore, useUserStore, useResourceStore } from '../store'
import { TOPICS, PERSONA_ICONS, PERSONA_LABELS } from '../lib/constants'
import { NeonCard, NeonButton, DifficultyBadge, Avatar } from '../components/ui'
import type { LeaderboardEntry, Persona, TopicId } from '../types'

// ─── Shared style tokens ───────────────────────────────────────────────────────
const inp = 'w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-amber-400 placeholder-gray-600'

// ─── Tab type ─────────────────────────────────────────────────────────────────
type Tab = 'users' | 'quests' | 'resources'

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmtTs(ms: number): string {
  return new Date(ms).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

function truncate(str: string, len = 12): string {
  return str.length > len ? str.slice(0, len) + '…' : str
}

const TOPIC_MAP = Object.fromEntries(TOPICS.map(t => [t.id, t])) as Record<TopicId, typeof TOPICS[number]>

// ─── Locked Screen ─────────────────────────────────────────────────────────────
function LockedScreen() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-6">
      <div className="text-center max-w-sm">
        <div className="text-6xl mb-6">🔒</div>
        <h1 className="font-display text-2xl font-bold text-amber-400 mb-3 tracking-widest">
          ACCESS DENIED
        </h1>
        <p className="text-gray-400 font-mono text-sm mb-6 leading-relaxed">
          Super Admin access is required to view this page.
        </p>
        <div
          className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 text-left"
          style={{ boxShadow: '0 0 20px rgba(245,158,11,0.1)' }}
        >
          <p className="text-xs text-gray-500 font-mono mb-1">HINT</p>
          <p className="text-amber-300/70 font-mono text-xs leading-relaxed">
            The Super Admin password can be set on the{' '}
            <span className="text-amber-300 font-bold">Profile page</span>. Look for the
            Super Admin section below the regular admin login.
          </p>
        </div>
      </div>
    </div>
  )
}

// ─── Users Tab ─────────────────────────────────────────────────────────────────
function UsersTab() {
  const { entries } = useLeaderboardStore()
  const { profile, progress } = useUserStore()
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const sorted = [...entries].sort((a, b) => a.rank - b.rank || b.xp - a.xp)

  const toggleRow = (userId: string) => {
    setExpandedId(prev => (prev === userId ? null : userId))
  }

  const getJourneyLabel = (level: number): string => {
    if (level <= 2) return 'Novice — just starting the path'
    if (level <= 4) return 'Apprentice — building foundations'
    if (level <= 6) return 'Practitioner — solid competency'
    if (level <= 8) return 'Expert — advanced mastery'
    return 'Apex — transcendent knowledge'
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-gray-500 font-mono">{entries.length} agents in the system</p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-amber-500/20">
        <table className="w-full text-sm font-mono">
          <thead>
            <tr className="border-b border-white/10 bg-amber-500/5">
              {['#', 'Agent', 'Role', 'Lvl', 'XP', 'Quests', 'Streak'].map(h => (
                <th
                  key={h}
                  className="px-4 py-3 text-left text-xs text-amber-400/70 tracking-wider font-display uppercase"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map(entry => {
              const isCurrentUser = entry.userId === profile?.id
              const isExpanded = expandedId === entry.userId

              return (
                <>
                  <tr
                    key={entry.userId}
                    onClick={() => toggleRow(entry.userId)}
                    className="border-b border-white/5 hover:bg-amber-500/5 cursor-pointer transition-colors"
                    style={isCurrentUser ? { outline: '1px solid rgba(0,255,255,0.4)', backgroundColor: 'rgba(0,255,255,0.04)' } : undefined}
                  >
                    <td className="px-4 py-3">
                      <span
                        className="font-display font-bold text-lg"
                        style={{ color: entry.rank === 1 ? '#ffd700' : entry.rank === 2 ? '#c0c0c0' : entry.rank === 3 ? '#cd7f32' : '#6b7280' }}
                      >
                        {entry.rank || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {/* Colored circle with first letter */}
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                          style={{
                            background: `hsl(${(entry.userId.charCodeAt(0) * 37) % 360}, 60%, 25%)`,
                            border: `1px solid hsl(${(entry.userId.charCodeAt(0) * 37) % 360}, 60%, 50%)`,
                            color: `hsl(${(entry.userId.charCodeAt(0) * 37) % 360}, 80%, 70%)`,
                          }}
                        >
                          {entry.displayName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="text-white font-medium text-xs">
                            {entry.displayName}
                            {isCurrentUser && (
                              <span className="ml-2 text-[10px] text-cyan-400 border border-cyan-400/40 rounded-full px-1.5 py-0.5">YOU</span>
                            )}
                          </div>
                          <div className="text-gray-600 text-[10px]">{truncate(entry.userId, 10)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-base" title={PERSONA_LABELS[entry.persona] ?? entry.persona}>
                        {PERSONA_ICONS[entry.persona] ?? '❓'}
                      </span>
                      <span className="ml-1 text-[10px] text-gray-500">{PERSONA_LABELS[entry.persona] ?? entry.persona}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-amber-400 font-bold">{entry.level}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-white">{entry.xp.toLocaleString()}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-cyan-400">{entry.completedQuestCount}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-green-400">🔥 {entry.streak}d</span>
                    </td>
                  </tr>

                  {/* Expanded detail panel */}
                  {isExpanded && (
                    <tr key={`${entry.userId}-detail`} className="bg-black/30">
                      <td colSpan={7} className="px-6 py-4">
                        <UserDetailPanel entry={entry} isCurrentUser={isCurrentUser} />
                      </td>
                    </tr>
                  )}
                </>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── User Detail Panel ─────────────────────────────────────────────────────────
function UserDetailPanel({ entry, isCurrentUser }: { entry: LeaderboardEntry; isCurrentUser: boolean }) {
  const { progress } = useUserStore()

  const getJourneyMilestones = (level: number) => {
    const milestones = [
      { label: 'Enrolled', reached: true },
      { label: 'First Quest', reached: level >= 1 },
      { label: 'Apprentice', reached: level >= 3 },
      { label: 'Practitioner', reached: level >= 5 },
      { label: 'Expert', reached: level >= 8 },
      { label: 'Apex', reached: level >= 10 },
    ]
    return milestones
  }

  const milestones = getJourneyMilestones(entry.level)

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Left: XP breakdown */}
      <div>
        <p className="text-xs text-amber-400 font-display uppercase tracking-wider mb-3">Topic XP</p>
        {isCurrentUser && progress ? (
          <div className="space-y-2">
            {TOPICS.map(topic => {
              const xp = progress.topicXP[topic.id as TopicId] ?? 0
              const maxXP = Math.max(...TOPICS.map(t => progress.topicXP[t.id as TopicId] ?? 0), 1)
              const pct = Math.round((xp / maxXP) * 100)
              return (
                <div key={topic.id}>
                  <div className="flex justify-between text-[10px] font-mono mb-1">
                    <span style={{ color: topic.color }}>{topic.icon} {topic.label}</span>
                    <span className="text-gray-400">{xp} XP</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-1.5">
                    <div
                      className="h-1.5 rounded-full"
                      style={{ width: `${pct}%`, background: topic.color, boxShadow: `0 0 6px ${topic.color}60` }}
                    />
                  </div>
                </div>
              )
            })}
            <div className="mt-2 pt-2 border-t border-white/10 text-[10px] text-gray-400 font-mono">
              <span className="text-amber-300">{progress.earnedBadgeIds.length}</span> badges earned
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {TOPICS.map((topic, i) => {
              const estXP = Math.max(0, Math.round((entry.xp / 4) * (1 - i * 0.1)))
              const maxXP = Math.round(entry.xp / 4)
              const pct = maxXP > 0 ? Math.round((estXP / maxXP) * 100) : 0
              return (
                <div key={topic.id}>
                  <div className="flex justify-between text-[10px] font-mono mb-1">
                    <span style={{ color: topic.color }}>{topic.icon} {topic.label}</span>
                    <span className="text-gray-500">~{estXP} XP est.</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-1.5">
                    <div
                      className="h-1.5 rounded-full opacity-60"
                      style={{ width: `${pct}%`, background: topic.color }}
                    />
                  </div>
                </div>
              )
            })}
            <div className="mt-2 pt-2 border-t border-white/10 text-[10px] text-gray-500 font-mono italic">
              Est. ~{Math.floor(entry.xp / 150)} quests based on XP
            </div>
          </div>
        )}
      </div>

      {/* Middle: Quest attempts (current user only) */}
      <div>
        <p className="text-xs text-amber-400 font-display uppercase tracking-wider mb-3">
          {isCurrentUser ? 'Quest Attempts' : 'Activity Summary'}
        </p>
        {isCurrentUser && progress ? (
          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
            {Object.entries(progress.questAttempts).length === 0 ? (
              <p className="text-[10px] text-gray-500 font-mono italic">No attempts yet</p>
            ) : (
              Object.entries(progress.questAttempts).map(([qId, attempts]) => (
                <div key={qId} className="bg-black/40 rounded-lg px-3 py-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-gray-400 font-mono">{truncate(qId, 14)}</span>
                    <span className="text-[10px] text-gray-500">{attempts.length}x</span>
                  </div>
                  <div className="flex gap-1 mt-1 flex-wrap">
                    {attempts.map((a, i) => (
                      <span
                        key={i}
                        className="text-[9px] px-1.5 py-0.5 rounded font-mono"
                        style={{
                          background: a.passed ? 'rgba(0,255,136,0.15)' : 'rgba(255,68,102,0.15)',
                          color: a.passed ? '#00ff88' : '#ff4466',
                        }}
                      >
                        {a.score}%
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="space-y-2 text-[10px] font-mono text-gray-400">
            <div className="flex justify-between">
              <span>Department</span>
              <span className="text-white capitalize">{entry.department}</span>
            </div>
            <div className="flex justify-between">
              <span>Total XP</span>
              <span className="text-amber-400">{entry.xp.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Level</span>
              <span className="text-white">{entry.level}</span>
            </div>
            <div className="flex justify-between">
              <span>Completed Quests</span>
              <span className="text-cyan-400">{entry.completedQuestCount}</span>
            </div>
            <div className="flex justify-between">
              <span>Streak</span>
              <span className="text-green-400">🔥 {entry.streak} days</span>
            </div>
            {entry.delta !== 0 && (
              <div className="flex justify-between">
                <span>Rank Change</span>
                <span style={{ color: entry.delta > 0 ? '#00ff88' : '#ff4466' }}>
                  {entry.delta > 0 ? '▲' : '▼'} {Math.abs(entry.delta)}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right: Learning Journey Timeline */}
      <div>
        <p className="text-xs text-amber-400 font-display uppercase tracking-wider mb-3">Learning Journey</p>
        <div className="relative">
          {milestones.map((m, i) => (
            <div key={i} className="flex items-center gap-3 mb-3">
              <div className="relative flex flex-col items-center">
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 z-10"
                  style={{
                    background: m.reached ? 'rgba(245,158,11,0.2)' : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${m.reached ? '#f59e0b' : 'rgba(255,255,255,0.15)'}`,
                    color: m.reached ? '#f59e0b' : '#4b5563',
                    boxShadow: m.reached ? '0 0 8px rgba(245,158,11,0.4)' : 'none',
                  }}
                >
                  {m.reached ? '✓' : '○'}
                </div>
                {i < milestones.length - 1 && (
                  <div
                    className="w-0.5 h-5 mt-0.5"
                    style={{ background: m.reached ? 'rgba(245,158,11,0.4)' : 'rgba(255,255,255,0.1)' }}
                  />
                )}
              </div>
              <span
                className="text-[10px] font-mono"
                style={{ color: m.reached ? '#d1d5db' : '#4b5563' }}
              >
                {m.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Quest Analytics Tab ───────────────────────────────────────────────────────
function QuestAnalyticsTab() {
  const { quests } = useQuestStore()

  const activeQuests = quests.filter(q => q.isActive)
  const avgQPerQuest = quests.length > 0
    ? (quests.reduce((s, q) => s + q.questions.length, 0) / quests.length).toFixed(1)
    : '0'

  const topicCounts = TOPICS.map(t => ({
    ...t,
    count: quests.filter(q => q.topicId === t.id).length,
  }))

  const PERSONA_LIST: Persona[] = ['software_engineer', 'sre', 'ops', 'product_manager']

  return (
    <div className="space-y-6">
      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Quests', value: quests.length, color: '#f59e0b', icon: '📋' },
          { label: 'Active', value: activeQuests.length, color: '#00ff88', icon: '✅' },
          { label: 'Avg Questions', value: avgQPerQuest, color: '#00ffff', icon: '❓' },
          { label: 'Diagnostic', value: quests.filter(q => q.isDiagnostic).length, color: '#9945ff', icon: '🔬' },
        ].map(stat => (
          <div
            key={stat.label}
            className="bg-[#111827] rounded-xl p-4 border"
            style={{ borderColor: `${stat.color}25`, boxShadow: `0 0 15px ${stat.color}08` }}
          >
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className="font-display text-2xl font-bold" style={{ color: stat.color }}>{stat.value}</div>
            <div className="text-xs text-gray-500 font-mono mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Topics breakdown */}
      <div className="bg-[#111827] rounded-xl p-4 border border-white/10">
        <h3 className="font-display text-sm text-amber-400 uppercase tracking-wider mb-4">Topics Breakdown</h3>
        <div className="space-y-3">
          {topicCounts.map(topic => {
            const pct = quests.length > 0 ? Math.round((topic.count / quests.length) * 100) : 0
            return (
              <div key={topic.id}>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span style={{ color: topic.color }}>{topic.icon} {topic.label}</span>
                  <span className="text-gray-400">{topic.count} quests</span>
                </div>
                <div className="w-full bg-white/10 rounded-full h-2">
                  <div
                    className="h-2 rounded-full transition-all"
                    style={{ width: `${pct}%`, background: topic.color, boxShadow: `0 0 8px ${topic.color}50` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Quest table */}
      <div className="overflow-x-auto rounded-xl border border-amber-500/20">
        <table className="w-full text-xs font-mono">
          <thead>
            <tr className="border-b border-white/10 bg-amber-500/5">
              {['Title', 'Topic', 'Difficulty', 'Questions', 'XP', 'Personas', 'Status'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-[10px] text-amber-400/70 tracking-wider font-display uppercase whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {quests.map(quest => {
              const topic = TOPIC_MAP[quest.topicId]
              return (
                <tr key={quest.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                  <td className="px-4 py-3 max-w-[200px]">
                    <div className="text-white font-medium truncate">{quest.title}</div>
                    {quest.isDiagnostic && (
                      <span className="inline-flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded-full mt-1"
                        style={{ background: 'rgba(153,69,255,0.15)', border: '1px solid rgba(153,69,255,0.4)', color: '#c084fc' }}>
                        🔬 Assessment
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {topic && (
                      <span className="text-xs" style={{ color: topic.color }}>
                        {topic.icon} {topic.label}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <DifficultyBadge difficulty={quest.difficulty} />
                  </td>
                  <td className="px-4 py-3 text-center text-cyan-400">{quest.questions.length}</td>
                  <td className="px-4 py-3 text-amber-400 font-bold whitespace-nowrap">+{quest.xpReward}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 flex-wrap">
                      {PERSONA_LIST.map(p => {
                        const rel = quest.personaRelevance[p]
                        const color = rel === 'required' ? '#ff4466' : rel === 'recommended' ? '#00ffff' : '#4b5563'
                        return (
                          <span
                            key={p}
                            className="text-[9px] px-1 py-0.5 rounded"
                            title={`${PERSONA_LABELS[p]}: ${rel}`}
                            style={{ background: `${color}15`, color, border: `1px solid ${color}30` }}
                          >
                            {PERSONA_ICONS[p]}
                          </span>
                        )
                      })}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className="text-[10px] px-2 py-0.5 rounded-full font-mono"
                      style={quest.isActive
                        ? { background: 'rgba(0,255,136,0.15)', color: '#00ff88', border: '1px solid rgba(0,255,136,0.3)' }
                        : { background: 'rgba(255,255,255,0.05)', color: '#6b7280', border: '1px solid rgba(255,255,255,0.1)' }
                      }
                    >
                      {quest.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── Resources Activity Tab ────────────────────────────────────────────────────
function ResourcesActivityTab() {
  const { resources, clickLog } = useResourceStore()

  const activeResources = resources.filter(r => r.isActive)

  // Click counts per resource
  const clickCounts = resources.map(r => ({
    ...r,
    count: clickLog.filter(c => c.resourceId === r.id).length,
  })).sort((a, b) => b.count - a.count)

  const mostClicked = clickCounts[0]
  const maxClicks = clickCounts[0]?.count ?? 1

  // Recent activity — latest 20 sorted desc
  const recent = [...clickLog]
    .sort((a, b) => b.clickedAt - a.clickedAt)
    .slice(0, 20)

  const getResourceTitle = (id: string) =>
    resources.find(r => r.id === id)?.title ?? id

  return (
    <div className="space-y-6">
      {/* Summary stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Total Resources', value: resources.length, sub: `${activeResources.length} active`, color: '#f59e0b', icon: '📚' },
          { label: 'Total Clicks', value: clickLog.length, sub: 'across all resources', color: '#00ffff', icon: '🖱️' },
          {
            label: 'Most Clicked',
            value: mostClicked ? mostClicked.count : 0,
            sub: mostClicked ? truncate(mostClicked.title, 22) : 'None yet',
            color: '#00ff88',
            icon: '🔥',
          },
        ].map(stat => (
          <div
            key={stat.label}
            className="bg-[#111827] rounded-xl p-4 border"
            style={{ borderColor: `${stat.color}25` }}
          >
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className="font-display text-2xl font-bold" style={{ color: stat.color }}>{stat.value}</div>
            <div className="text-xs text-gray-500 font-mono mt-0.5">{stat.label}</div>
            <div className="text-[10px] text-gray-600 font-mono mt-1 truncate">{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* CSS bar chart */}
      {resources.length > 0 ? (
        <div className="bg-[#111827] rounded-xl p-5 border border-white/10">
          <h3 className="font-display text-sm text-amber-400 uppercase tracking-wider mb-5">
            Click Distribution
          </h3>
          <div className="space-y-3">
            {clickCounts.slice(0, 10).map(r => {
              const pct = maxClicks > 0 ? Math.round((r.count / maxClicks) * 100) : 0
              const topic = TOPICS.find(t => t.id === r.topicId)
              const barColor = topic?.color ?? '#f59e0b'
              return (
                <div key={r.id} className="flex items-center gap-3">
                  <div className="w-40 text-[10px] font-mono text-gray-400 truncate flex-shrink-0">
                    {r.title}
                  </div>
                  <div className="flex-1 bg-white/5 rounded-full h-3 relative overflow-hidden">
                    <div
                      className="h-3 rounded-full transition-all duration-700"
                      style={{
                        width: `${pct}%`,
                        background: barColor,
                        boxShadow: `0 0 8px ${barColor}50`,
                      }}
                    />
                  </div>
                  <span className="text-xs font-mono text-white w-8 text-right flex-shrink-0">
                    {r.count}
                  </span>
                </div>
              )
            })}
          </div>
          {clickCounts.length === 0 && (
            <p className="text-gray-500 font-mono text-xs italic text-center py-4">
              No clicks recorded yet
            </p>
          )}
        </div>
      ) : (
        <div className="bg-[#111827] rounded-xl p-8 border border-white/10 text-center">
          <p className="text-gray-500 font-mono text-sm">No resources configured yet.</p>
          <p className="text-gray-600 font-mono text-xs mt-1">Add learning resources to track engagement.</p>
        </div>
      )}

      {/* Recent activity log */}
      <div className="bg-[#111827] rounded-xl border border-white/10 overflow-hidden">
        <div className="px-5 py-4 border-b border-white/10">
          <h3 className="font-display text-sm text-amber-400 uppercase tracking-wider">
            Recent Activity
          </h3>
        </div>

        {clickLog.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <div className="text-3xl mb-3">🌑</div>
            <p className="text-gray-500 font-mono text-sm">No activity yet</p>
            <p className="text-gray-600 font-mono text-xs mt-1">
              Clicks on learning resources will appear here
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono">
              <thead>
                <tr className="bg-amber-500/5 border-b border-white/5">
                  {['Time', 'Resource', 'User', 'Score at Click'].map(h => (
                    <th key={h} className="px-4 py-2.5 text-left text-[10px] text-amber-400/60 tracking-wider font-display uppercase">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recent.map((entry, i) => (
                  <tr
                    key={i}
                    className="border-b border-white/5 hover:bg-white/2 transition-colors"
                  >
                    <td className="px-4 py-2.5 text-gray-500 whitespace-nowrap">
                      {fmtTs(entry.clickedAt)}
                    </td>
                    <td className="px-4 py-2.5 text-white max-w-[200px]">
                      <span className="truncate block">{getResourceTitle(entry.resourceId)}</span>
                    </td>
                    <td className="px-4 py-2.5 text-cyan-400/70">
                      {truncate(entry.userId, 14)}
                    </td>
                    <td className="px-4 py-2.5">
                      {entry.questScore !== undefined ? (
                        <span
                          className="px-2 py-0.5 rounded-full text-[10px]"
                          style={
                            entry.questScore >= 70
                              ? { background: 'rgba(0,255,136,0.15)', color: '#00ff88', border: '1px solid rgba(0,255,136,0.3)' }
                              : { background: 'rgba(255,215,0,0.15)', color: '#ffd700', border: '1px solid rgba(255,215,0,0.3)' }
                          }
                        >
                          {entry.questScore}%
                        </span>
                      ) : (
                        <span className="text-gray-600">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function SuperAdminPage() {
  const { isSuperAdmin } = useSuperAdminStore()
  const [activeTab, setActiveTab] = useState<Tab>('users')

  if (!isSuperAdmin) return <LockedScreen />

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'users', label: 'Users', icon: '👥' },
    { id: 'quests', label: 'Quest Analytics', icon: '📊' },
    { id: 'resources', label: 'Resources Activity', icon: '📚' },
  ]

  return (
    <div className="min-h-screen bg-[#0a0a0f]" style={{ backgroundImage: 'radial-gradient(ellipse at top, rgba(245,158,11,0.04) 0%, transparent 60%)' }}>
      {/* Header */}
      <div
        className="border-b px-6 py-4 flex items-center justify-between sticky top-0 z-20 backdrop-blur-sm"
        style={{
          background: 'rgba(10,10,15,0.9)',
          borderColor: 'rgba(245,158,11,0.25)',
          boxShadow: '0 2px 20px rgba(245,158,11,0.08)',
        }}
      >
        <div>
          <h1
            className="font-display text-xl font-black tracking-widest"
            style={{ color: '#f59e0b', textShadow: '0 0 20px rgba(245,158,11,0.5)' }}
          >
            ⚡ NEXUS OPS CENTER
          </h1>
          <p className="text-[10px] text-amber-600/60 font-mono tracking-wider mt-0.5">
            SUPER ADMIN — CLEARANCE LEVEL MAX
          </p>
        </div>
        <div
          className="flex items-center gap-2 text-xs font-mono px-3 py-1.5 rounded-full"
          style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', color: '#f59e0b' }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
          LIVE
        </div>
      </div>

      {/* Tabs */}
      <div
        className="border-b px-6 flex gap-1"
        style={{ borderColor: 'rgba(245,158,11,0.15)', background: 'rgba(0,0,0,0.3)' }}
      >
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="flex items-center gap-2 px-4 py-3 text-sm font-mono transition-all cursor-pointer relative"
            style={
              activeTab === tab.id
                ? { color: '#f59e0b', borderBottom: '2px solid #f59e0b' }
                : { color: '#6b7280', borderBottom: '2px solid transparent' }
            }
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        {activeTab === 'users' && <UsersTab />}
        {activeTab === 'quests' && <QuestAnalyticsTab />}
        {activeTab === 'resources' && <ResourcesActivityTab />}
      </div>
    </div>
  )
}
