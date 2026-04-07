import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useUserStore, useQuestStore } from '../store'
import { TOPICS, DIFFICULTY_META, PERSONA_LABELS } from '../lib/constants'
import { DifficultyBadge, NeonButton } from '../components/ui'

export default function LearningPathPage() {
  const navigate = useNavigate()
  const { profile, progress } = useUserStore()
  const { quests } = useQuestStore()

  if (!profile || !progress) return null

  const isCompleted = (id: string) => progress.completedQuestIds.includes(id)
  const isLocked = (q: (typeof quests)[0]) => q.prerequisites.some(pid => !isCompleted(pid))

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-white mb-1">Learning Path</h1>
        <p className="text-gray-400 font-mono text-sm">
          Optimized path for {PERSONA_LABELS[profile.persona]} · Complete quests in order to unlock advanced content
        </p>
      </div>

      {TOPICS.map(topic => {
        const topicQuests = quests
          .filter(q => q.topicId === topic.id && q.isActive)
          .sort((a, b) => {
            const order = { bronze: 0, silver: 1, gold: 2, platinum: 3 }
            return order[a.difficulty] - order[b.difficulty]
          })

        const doneCount = topicQuests.filter(q => isCompleted(q.id)).length
        const topicPct = topicQuests.length > 0 ? Math.round((doneCount / topicQuests.length) * 100) : 0

        return (
          <motion.div
            key={topic.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            {/* Topic header */}
            <div
              className="flex items-center gap-4 p-4 rounded-xl border mb-4"
              style={{ borderColor: `${topic.color}40`, background: `${topic.color}08` }}
            >
              <span className="text-3xl">{topic.icon}</span>
              <div className="flex-1">
                <h2 className="font-display text-lg text-white font-bold">{topic.label}</h2>
                <div className="text-xs text-gray-400 font-mono mt-0.5">{topic.description}</div>
                <div className="flex items-center gap-3 mt-2">
                  <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${topicPct}%`, background: topic.color, boxShadow: `0 0 8px ${topic.color}80` }}
                    />
                  </div>
                  <span className="text-xs font-mono whitespace-nowrap" style={{ color: topic.color }}>
                    {doneCount}/{topicQuests.length} · {topicPct}%
                  </span>
                </div>
              </div>
            </div>

            {/* Quest nodes */}
            <div className="ml-4 space-y-0">
              {topicQuests.map((q, i) => {
                const done = isCompleted(q.id)
                const locked = !done && isLocked(q)
                const active = !done && !locked
                const isLast = i === topicQuests.length - 1

                return (
                  <div key={q.id} className="flex items-stretch gap-4">
                    {/* Vertical connector */}
                    <div className="flex flex-col items-center w-8 flex-shrink-0">
                      <div
                        className="w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm flex-shrink-0 z-10"
                        style={done
                          ? { borderColor: '#00ff88', background: 'rgba(0,255,136,0.2)', color: '#00ff88' }
                          : locked
                          ? { borderColor: 'rgba(255,255,255,0.15)', background: '#0d1117', color: '#4b5563' }
                          : { borderColor: topic.color, background: `${topic.color}15`, color: topic.color }
                        }
                      >
                        {done ? '✓' : locked ? '🔒' : i + 1}
                      </div>
                      {!isLast && (
                        <div
                          className="w-0.5 flex-1 my-1"
                          style={{ background: done ? 'rgba(0,255,136,0.4)' : 'rgba(255,255,255,0.08)' }}
                        />
                      )}
                    </div>

                    {/* Quest card */}
                    <div
                      className="flex-1 mb-2 p-4 rounded-xl border transition-all duration-200 cursor-pointer group"
                      style={done
                        ? { borderColor: 'rgba(0,255,136,0.25)', background: 'rgba(0,255,136,0.05)' }
                        : locked
                        ? { borderColor: 'rgba(255,255,255,0.05)', background: 'transparent', opacity: 0.5 }
                        : { borderColor: `${topic.color}25`, background: `${topic.color}05` }
                      }
                      onClick={() => !locked && navigate(`/quests/${q.id}`)}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="min-w-0">
                            <div
                              className="font-display text-sm font-medium mb-1 transition-colors"
                              style={{ color: done ? '#86efac' : locked ? '#4b5563' : active ? '#e8e8f0' : '#e8e8f0' }}
                            >
                              {q.title}
                            </div>
                            <div className="flex items-center gap-2">
                              <DifficultyBadge difficulty={q.difficulty} />
                              <span className="text-xs text-gray-500 font-mono">~{q.estimatedMinutes}m</span>
                              <span className="text-xs text-gray-500 font-mono">{q.questions.length}Q</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 flex-shrink-0">
                          <span
                            className="text-sm font-display font-bold"
                            style={{ color: DIFFICULTY_META[q.difficulty].color }}
                          >
                            +{q.xpReward} XP
                          </span>
                          {active && (
                            <NeonButton size="sm" onClick={(e) => { e.stopPropagation(); navigate(`/quests/${q.id}`) }}>
                              Play →
                            </NeonButton>
                          )}
                          {done && <span className="text-green-400 text-sm">✓</span>}
                          {locked && q.prerequisites.length > 0 && (
                            <span className="text-xs text-gray-500 font-mono">
                              Unlock: complete previous
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
