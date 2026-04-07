import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useUserStore, useQuestStore } from '../store'
import { TOPICS, DIFFICULTY_META, PERSONA_LABELS } from '../lib/constants'
import { NeonCard, DifficultyBadge, TopicPill, NeonButton } from '../components/ui'
import type { TopicId, QuestDifficulty } from '../types'

export default function QuestMapPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { progress, profile } = useUserStore()
  const { quests } = useQuestStore()

  const [topicFilter, setTopicFilter] = useState<TopicId | 'all'>((searchParams.get('topic') as TopicId) ?? 'all')
  const [diffFilter, setDiffFilter] = useState<QuestDifficulty | 'all'>('all')
  const [roleFilter, setRoleFilter] = useState<'all' | 'required' | 'recommended'>('all')
  const [search, setSearch] = useState('')

  const filtered = quests.filter(q => {
    if (!q.isActive) return false
    if (topicFilter !== 'all' && q.topicId !== topicFilter) return false
    if (diffFilter !== 'all' && q.difficulty !== diffFilter) return false
    if (roleFilter !== 'all' && profile && q.personaRelevance[profile.persona] !== roleFilter) return false
    if (search && !q.title.toLowerCase().includes(search.toLowerCase()) && !q.tags.some(t => t.includes(search.toLowerCase()))) return false
    return true
  })

  const isCompleted = (id: string) => progress?.completedQuestIds.includes(id) ?? false
  const isLocked = (q: (typeof quests)[0]) => q.prerequisites.some(pid => !isCompleted(pid))

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-white mb-1">Quest Map</h1>
        <p className="text-gray-400 font-mono text-sm">
          {filtered.length} quests available · {progress?.completedQuestIds.length ?? 0} completed
        </p>
      </div>

      {/* Filters */}
      <div className="bg-[#111827] border border-white/10 rounded-xl p-4 mb-6 space-y-3">
        {/* Search */}
        <input
          type="text"
          placeholder="Search quests by title or tag..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-white font-mono text-sm focus:outline-none focus:border-cyan-400 placeholder-gray-600"
        />

        {/* Topic filter */}
        <div className="flex flex-wrap gap-2">
          <TopicPill icon="🌐" label="All Topics" color="#6b7280" active={topicFilter === 'all'} onClick={() => setTopicFilter('all')} />
          {TOPICS.map(t => (
            <TopicPill key={t.id} icon={t.icon} label={t.label} color={t.color} active={topicFilter === t.id} onClick={() => setTopicFilter(t.id)} />
          ))}
        </div>

        {/* Difficulty + role filters */}
        <div className="flex flex-wrap gap-2">
          {(['all', 'bronze', 'silver', 'gold', 'platinum'] as const).map(d => (
            <button
              key={d}
              onClick={() => setDiffFilter(d)}
              className="px-3 py-1 rounded-full border text-xs font-mono transition-all cursor-pointer"
              style={diffFilter === d
                ? d === 'all'
                  ? { borderColor: '#6b7280', background: '#6b728020', color: '#9ca3af' }
                  : { borderColor: DIFFICULTY_META[d]?.color, background: `${DIFFICULTY_META[d]?.color}20`, color: DIFFICULTY_META[d]?.color }
                : { borderColor: 'rgba(255,255,255,0.1)', color: '#6b7280' }
              }
            >
              {d === 'all' ? 'All Difficulties' : DIFFICULTY_META[d].label}
            </button>
          ))}
          <div className="w-px bg-white/10" />
          {(['all', 'required', 'recommended'] as const).map(r => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className="px-3 py-1 rounded-full border text-xs font-mono transition-all cursor-pointer"
              style={roleFilter === r
                ? { borderColor: '#00ffff', background: 'rgba(0,255,255,0.1)', color: '#00ffff' }
                : { borderColor: 'rgba(255,255,255,0.1)', color: '#6b7280' }
              }
            >
              {r === 'all' ? `All Roles` : r.charAt(0).toUpperCase() + r.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Quest grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-500 font-mono">
          <div className="text-4xl mb-3">🔍</div>
          <div>No quests match your filters.</div>
          <NeonButton onClick={() => { setTopicFilter('all'); setDiffFilter('all'); setRoleFilter('all'); setSearch('') }} variant="ghost" size="sm" className="mt-4">
            Clear filters
          </NeonButton>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((q, i) => {
            const topic = TOPICS.find(t => t.id === q.topicId)!
            const done = isCompleted(q.id)
            const locked = !done && isLocked(q)
            const relevance = profile ? q.personaRelevance[profile.persona] : 'optional'

            return (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <div
                  className="relative bg-[#111827] rounded-xl border p-5 cursor-pointer transition-all duration-200 group h-full flex flex-col"
                  style={{
                    borderColor: done ? 'rgba(0,255,136,0.3)' : locked ? 'rgba(255,255,255,0.05)' : `${topic.color}30`,
                    opacity: locked ? 0.5 : 1,
                  }}
                  onClick={() => !locked && navigate(`/quests/${q.id}`)}
                >
                  {/* Status badge */}
                  {done && (
                    <div className="absolute top-3 right-3 text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 border border-green-500/30 font-mono">
                      ✓ Done
                    </div>
                  )}
                  {locked && (
                    <div className="absolute top-3 right-3 text-xs px-2 py-0.5 rounded-full bg-black/40 text-gray-500 border border-white/10 font-mono">
                      🔒 Locked
                    </div>
                  )}
                  {relevance === 'required' && !done && !locked && (
                    <div className="absolute top-3 right-3 text-xs px-2 py-0.5 rounded-full bg-red-500/15 text-red-400 border border-red-500/30 font-mono">
                      Required
                    </div>
                  )}

                  {/* Topic icon */}
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
                      style={{ background: `${topic.color}15`, border: `1px solid ${topic.color}30` }}
                    >
                      {topic.icon}
                    </div>
                    <div>
                      <div className="text-xs text-gray-400 font-mono">{topic.label}</div>
                      <DifficultyBadge difficulty={q.difficulty} />
                    </div>
                  </div>

                  {/* Title + description */}
                  <h3 className="font-display text-sm font-bold text-white mb-1 group-hover:text-cyan-300 transition-colors">{q.title}</h3>
                  <p className="text-xs text-gray-400 font-mono mb-4 flex-1 leading-relaxed line-clamp-2">{q.description}</p>

                  {/* Footer */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-500 font-mono">⏱ {q.estimatedMinutes}m</span>
                      <span className="text-xs text-gray-500 font-mono">❓ {q.questions.length}Q</span>
                    </div>
                    <div className="text-sm font-display font-bold" style={{ color: DIFFICULTY_META[q.difficulty].color }}>
                      +{q.xpReward} XP
                    </div>
                  </div>

                  {/* Lore preview */}
                  {q.loreText && !done && !locked && (
                    <div className="mt-3 pt-3 border-t border-white/5 text-xs text-gray-500 font-mono italic line-clamp-1">
                      "{q.loreText.substring(0, 80)}..."
                    </div>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
