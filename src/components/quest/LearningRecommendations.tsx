import { useResourceStore } from '../../store'
import { TOPICS } from '../../lib/constants'
import { NeonButton } from '../ui'
import type { ResourceLevel, TopicId } from '../../types'

// ─── Shared style tokens ───────────────────────────────────────────────────────
const inp = 'w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-fuchsia-400 placeholder-gray-600'

// Suppress unused variable warning — these tokens are available for consumers of
// this module pattern and match the project convention.
void inp

// ─── Score interpretation ──────────────────────────────────────────────────────
interface ScoreTier {
  emoji: string
  label: string
  tagline: string
  color: string
  level: ResourceLevel
}

function getScoreTier(score: number): ScoreTier {
  if (score <= 40) {
    return {
      emoji: '🌱',
      label: 'Emerging Learner',
      tagline: 'Your AI journey is just beginning. Start with foundational resources.',
      color: '#f59e0b',
      level: 'beginner',
    }
  }
  if (score <= 70) {
    return {
      emoji: '📈',
      label: 'Developing Practitioner',
      tagline: 'You have a solid base. Time to go deeper.',
      color: '#00ffff',
      level: 'intermediate',
    }
  }
  return {
    emoji: '🚀',
    label: 'Advanced Practitioner',
    tagline: 'Impressive knowledge! Target advanced and specialized topics.',
    color: '#00ff88',
    level: 'advanced',
  }
}

// ─── Resource type badge ───────────────────────────────────────────────────────
function ResourceTypeBadge({ type }: { type: string }) {
  const styles: Record<string, { bg: string; color: string; border: string; label: string }> = {
    free: {
      bg: 'rgba(16,185,129,0.15)',
      color: '#34d399',
      border: 'rgba(16,185,129,0.35)',
      label: 'FREE',
    },
    paid: {
      bg: 'rgba(245,158,11,0.15)',
      color: '#fbbf24',
      border: 'rgba(245,158,11,0.35)',
      label: 'PAID',
    },
    freemium: {
      bg: 'rgba(0,255,255,0.1)',
      color: '#67e8f9',
      border: 'rgba(0,255,255,0.3)',
      label: 'FREEMIUM',
    },
  }
  const s = styles[type] ?? styles.free
  return (
    <span
      className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full"
      style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}
    >
      {s.label}
    </span>
  )
}

// ─── Attempt chart (pure CSS) ──────────────────────────────────────────────────
function AttemptChart({ allAttempts }: { allAttempts: { score: number; attemptedAt: number }[] }) {
  const maxScore = 100
  const improvement = allAttempts[allAttempts.length - 1].score - allAttempts[0].score
  const fmtDate = (ts: number) =>
    new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

  return (
    <div
      className="rounded-xl p-4 border"
      style={{ background: 'rgba(0,255,255,0.03)', borderColor: 'rgba(0,255,255,0.15)' }}
    >
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-cyan-400 font-display uppercase tracking-wider">Score History</p>
        {improvement !== 0 && (
          <span
            className="text-xs font-mono font-bold px-2 py-0.5 rounded-full"
            style={
              improvement > 0
                ? { background: 'rgba(0,255,136,0.15)', color: '#00ff88', border: '1px solid rgba(0,255,136,0.3)' }
                : { background: 'rgba(255,68,102,0.15)', color: '#ff4466', border: '1px solid rgba(255,68,102,0.3)' }
            }
          >
            {improvement > 0 ? '📈' : '📉'} {improvement > 0 ? '+' : ''}{improvement}% since first attempt
          </span>
        )}
      </div>

      <div className="flex items-end gap-2 h-24">
        {allAttempts.map((attempt, i) => {
          const heightPct = Math.max(4, (attempt.score / maxScore) * 100)
          const isLatest = i === allAttempts.length - 1
          const barColor = isLatest ? '#00ffff' : '#374151'
          return (
            <div key={i} className="flex flex-col items-center gap-1 flex-1 min-w-0">
              <span className="text-[9px] font-mono text-gray-400 whitespace-nowrap">
                {attempt.score}%
              </span>
              <div className="w-full rounded-t-sm relative" style={{ height: '60px' }}>
                <div
                  className="absolute bottom-0 w-full rounded-t-sm transition-all"
                  style={{
                    height: `${heightPct}%`,
                    background: isLatest
                      ? `linear-gradient(to top, ${barColor}40, ${barColor})`
                      : barColor,
                    boxShadow: isLatest ? `0 0 8px ${barColor}60` : undefined,
                  }}
                />
              </div>
              <span className="text-[8px] font-mono text-gray-600 whitespace-nowrap truncate w-full text-center">
                #{i + 1} {fmtDate(attempt.attemptedAt)}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Props ────────────────────────────────────────────────────────────────────
interface Props {
  score: number
  questId: string
  userId: string
  allAttempts: { score: number; attemptedAt: number }[]
}

// ─── Main Component ────────────────────────────────────────────────────────────
export default function LearningRecommendations({ score, questId: _questId, userId, allAttempts }: Props) {
  const { resources, logClick } = useResourceStore()
  const tier = getScoreTier(score)

  // Filter resources by recommended level and active status
  const recommended = resources
    .filter(r => r.isActive && r.level === tier.level)
    .sort((a, b) => {
      // Sort by topic order first
      const topicOrder = TOPICS.map(t => t.id as string)
      const aIdx = topicOrder.indexOf(a.topicId)
      const bIdx = topicOrder.indexOf(b.topicId)
      if (aIdx !== bIdx) return (aIdx === -1 ? 99 : aIdx) - (bIdx === -1 ? 99 : bIdx)
      return a.title.localeCompare(b.title)
    })
    .slice(0, 6)

  // Group by topic
  const grouped = recommended.reduce<Record<string, typeof recommended>>((acc, r) => {
    const key = r.topicId
    if (!acc[key]) acc[key] = []
    acc[key].push(r)
    return acc
  }, {})

  const handleOpen = (resourceId: string, url: string) => {
    logClick(resourceId, userId, score)
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="space-y-6 mt-6">
      {/* ── Score interpretation banner ─────────────────────────────────────── */}
      <div
        className="rounded-2xl p-5 border relative overflow-hidden"
        style={{
          background: `radial-gradient(ellipse at top left, ${tier.color}12, rgba(17,24,39,0.9))`,
          borderColor: `${tier.color}35`,
          boxShadow: `0 0 30px ${tier.color}10`,
        }}
      >
        {/* Decorative glow orb */}
        <div
          className="absolute -top-8 -right-8 w-32 h-32 rounded-full opacity-10 blur-2xl"
          style={{ background: tier.color }}
        />
        <div className="relative flex items-start gap-4">
          <div
            className="text-4xl w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: `${tier.color}15`, border: `1px solid ${tier.color}30` }}
          >
            {tier.emoji}
          </div>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h3
                className="font-display text-lg font-bold"
                style={{ color: tier.color, textShadow: `0 0 15px ${tier.color}60` }}
              >
                {tier.label}
              </h3>
              <span
                className="text-xs font-mono px-2 py-0.5 rounded-full"
                style={{
                  background: `${tier.color}15`,
                  border: `1px solid ${tier.color}30`,
                  color: tier.color,
                }}
              >
                {score}% score
              </span>
            </div>
            <p className="text-gray-300 text-sm font-mono leading-relaxed">{tier.tagline}</p>
            <p className="text-gray-500 text-xs font-mono mt-2">
              Showing <span style={{ color: tier.color }}>{tier.level}</span>-level resources tailored for your current proficiency.
            </p>
          </div>
        </div>
      </div>

      {/* ── Progress comparison chart ──────────────────────────────────────────── */}
      {allAttempts.length > 1 && (
        <AttemptChart allAttempts={allAttempts} />
      )}

      {/* ── Recommended resources ─────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-sm uppercase tracking-wider" style={{ color: tier.color }}>
            🎯 Recommended Learning Path
          </h3>
          <span className="text-xs font-mono text-gray-500">
            {recommended.length} resource{recommended.length !== 1 ? 's' : ''} curated for you
          </span>
        </div>

        {recommended.length === 0 ? (
          <div
            className="rounded-xl p-8 text-center border border-white/10"
            style={{ background: 'rgba(17,24,39,0.6)' }}
          >
            <div className="text-3xl mb-3">📭</div>
            <p className="text-gray-400 font-mono text-sm">No resources available for your level yet.</p>
            <p className="text-gray-600 font-mono text-xs mt-1">Check back as the resource library grows.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(grouped).map(([topicId, topicResources]) => {
              const topic = TOPICS.find(t => t.id === topicId)
              const topicColor = topic?.color ?? '#9ca3af'
              return (
                <div key={topicId}>
                  {/* Topic group header */}
                  <div className="flex items-center gap-2 mb-3">
                    <div
                      className="h-px flex-1"
                      style={{ background: `linear-gradient(to right, ${topicColor}40, transparent)` }}
                    />
                    <span
                      className="text-xs font-display font-bold uppercase tracking-wider px-3 py-1 rounded-full"
                      style={{
                        color: topicColor,
                        background: `${topicColor}10`,
                        border: `1px solid ${topicColor}25`,
                      }}
                    >
                      {topic?.icon ?? '🔹'} {topic?.label ?? topicId}
                    </span>
                    <div
                      className="h-px flex-1"
                      style={{ background: `linear-gradient(to left, ${topicColor}40, transparent)` }}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {topicResources.map(resource => (
                      <ResourceCard
                        key={resource.id}
                        resource={resource}
                        topicColor={topicColor}
                        onOpen={handleOpen}
                      />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* ── Retake button ──────────────────────────────────────────────────────── */}
      <div
        className="rounded-xl p-5 border flex items-center justify-between gap-4"
        style={{ background: 'rgba(17,24,39,0.6)', borderColor: 'rgba(255,255,255,0.08)' }}
      >
        <div>
          <p className="text-white font-mono text-sm font-medium">Want to improve your score?</p>
          <p className="text-gray-500 font-mono text-xs mt-0.5">
            Study the resources above, then retake the assessment to track your growth.
          </p>
        </div>
        <NeonButton
          onClick={() => window.location.reload()}
          variant="magenta"
          size="md"
          className="flex-shrink-0"
        >
          🔄 Retake Assessment
        </NeonButton>
      </div>
    </div>
  )
}

// ─── Resource Card ─────────────────────────────────────────────────────────────
interface ResourceCardProps {
  resource: {
    id: string
    title: string
    provider: string
    description: string
    type: string
    url: string
    durationHours?: number
    tags: string[]
  }
  topicColor: string
  onOpen: (id: string, url: string) => void
}

function ResourceCard({ resource, topicColor, onOpen }: ResourceCardProps) {
  return (
    <div
      className="rounded-xl p-4 border flex flex-col gap-3 transition-all duration-200 hover:-translate-y-0.5"
      style={{
        background: 'rgba(17,24,39,0.8)',
        borderColor: `${topicColor}20`,
        boxShadow: `0 2px 12px rgba(0,0,0,0.3)`,
      }}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-white font-mono text-sm font-medium leading-snug line-clamp-2">
            {resource.title}
          </p>
          <p className="text-gray-500 text-xs font-mono mt-0.5">{resource.provider}</p>
        </div>
        <ResourceTypeBadge type={resource.type} />
      </div>

      {/* Description */}
      <p className="text-gray-400 text-xs font-mono leading-relaxed line-clamp-2">
        {resource.description}
      </p>

      {/* Meta row */}
      <div className="flex items-center gap-3 text-[10px] font-mono text-gray-500">
        {resource.durationHours !== undefined && (
          <span className="flex items-center gap-1">
            <span>⏱</span>
            <span>{resource.durationHours}h</span>
          </span>
        )}
        {resource.tags.slice(0, 3).map(tag => (
          <span
            key={tag}
            className="px-1.5 py-0.5 rounded"
            style={{ background: 'rgba(255,255,255,0.05)', color: '#6b7280', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Action */}
      <button
        onClick={() => onOpen(resource.id, resource.url)}
        className="mt-auto flex items-center gap-2 text-xs font-mono font-medium transition-all cursor-pointer group px-3 py-2 rounded-lg"
        style={{
          color: topicColor,
          background: `${topicColor}10`,
          border: `1px solid ${topicColor}25`,
        }}
        onMouseEnter={e => {
          const el = e.currentTarget
          el.style.background = `${topicColor}20`
          el.style.borderColor = `${topicColor}50`
        }}
        onMouseLeave={e => {
          const el = e.currentTarget
          el.style.background = `${topicColor}10`
          el.style.borderColor = `${topicColor}25`
        }}
      >
        <span>Open Resource</span>
        <span className="transition-transform group-hover:translate-x-1">→</span>
      </button>
    </div>
  )
}
