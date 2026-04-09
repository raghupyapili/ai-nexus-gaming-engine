import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { v4 as uuidv4 } from 'uuid'
import { useAdminStore, useQuestStore, useUserStore, useResourceStore } from '../store'
import { TOPICS, DIFFICULTY_META } from '../lib/constants'
import { NeonCard, NeonButton, DifficultyBadge } from '../components/ui'
import type {
  Quest, TopicId, QuestDifficulty, Question,
  MCQQuestion, ScenarioQuestion, CodeReviewQuestion, DragDropQuestion, RankingQuestion,
  Persona, QuestionType, PersonaRelevance, LearningResource, ResourceType, ResourceLevel,
} from '../types'

// ─── Shared style tokens ───────────────────────────────────────────────────────
const inp = 'w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-fuchsia-400 placeholder-gray-600'
const sel = 'w-full bg-[#0d1117] border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-fuchsia-400'
const lbl = 'text-xs text-gray-400 font-mono block mb-1'

// ─── Constants ─────────────────────────────────────────────────────────────────
const PERSONAS: { id: Persona; label: string; icon: string }[] = [
  { id: 'software_engineer', label: 'Software Engineer', icon: '💻' },
  { id: 'sre', label: 'SRE', icon: '⚙️' },
  { id: 'ops', label: 'Ops', icon: '🔧' },
  { id: 'product_manager', label: 'Product Manager', icon: '📋' },
]

const Q_TYPES: { type: QuestionType; label: string; icon: string; desc: string }[] = [
  { type: 'mcq', label: 'Multiple Choice', icon: '🔘', desc: 'Single or multi-select answer' },
  { type: 'scenario', label: 'Scenario', icon: '🎭', desc: 'Situational with consequences' },
  { type: 'code_review', label: 'Code Review', icon: '🔍', desc: 'Find bugs in code' },
  { type: 'drag_drop', label: 'Drag & Drop', icon: '🔀', desc: 'Match items to targets' },
  { type: 'ranking', label: 'Ranking', icon: '📊', desc: 'Order items correctly' },
]

function makeDefault(type: QuestionType): Question {
  const base = { id: uuidv4(), type, prompt: '', explanation: '', points: 25 }
  switch (type) {
    case 'mcq': return {
      ...base, type: 'mcq', multiSelect: false,
      options: ['a', 'b', 'c', 'd'].map(id => ({ id, text: '', isCorrect: id === 'c' })),
    }
    case 'scenario': return {
      ...base, type: 'scenario', scenario: '',
      options: ['a', 'b', 'c'].map(id => ({ id, text: '', isCorrect: id === 'a', consequence: '' })),
    }
    case 'code_review': return {
      ...base, type: 'code_review', codeSnippet: '', language: 'python', issues: [], correctIssueIds: [],
    }
    case 'drag_drop': {
      const items = Array.from({ length: 3 }, () => ({ id: uuidv4(), label: '' }))
      return { ...base, type: 'drag_drop', items, targets: items.map(it => ({ id: uuidv4(), label: '', acceptsItemId: it.id })) }
    }
    case 'ranking': {
      const items = Array.from({ length: 3 }, () => ({ id: uuidv4(), label: '' }))
      return { ...base, type: 'ranking', items, correctOrder: items.map(i => i.id) }
    }
  }
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function AdminPage() {
  const navigate = useNavigate()
  const { isAdminMode } = useAdminStore()
  const { quests, addQuest, deleteQuest, updateQuest } = useQuestStore()
  const { profile } = useUserStore()
  const [tab, setTab] = useState<'overview' | 'create' | 'manage' | 'import' | 'resources'>('overview')

  if (!isAdminMode) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="text-4xl">🔒</div>
        <div className="text-gray-400 font-mono">Admin access required</div>
        <NeonButton onClick={() => navigate('/profile')} variant="ghost">Go to Profile →</NeonButton>
      </div>
    )
  }

  const totalQuests = quests.length
  const activeQuests = quests.filter(q => q.isActive).length
  const customQuests = quests.filter(q => q.authorId !== 'system').length
  const topicBreakdown = TOPICS.map(t => ({ ...t, count: quests.filter(q => q.topicId === t.id).length }))

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-fuchsia-300 mb-1">Admin Dashboard</h1>
          <p className="text-gray-400 font-mono text-sm">Quest management and analytics</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {([
            { key: 'overview', label: '📊 Overview' },
            { key: 'create', label: '➕ Create Quest' },
            { key: 'manage', label: '🗂️ Manage' },
            { key: 'import', label: '📥 Import JSON' },
            { key: 'resources', label: '📚 Resources' },
          ] as const).map(({ key, label }) => (
            <NeonButton key={key} onClick={() => setTab(key)} variant={tab === key ? 'magenta' : 'ghost'} size="sm">
              {label}
            </NeonButton>
          ))}
        </div>
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total Quests', value: totalQuests, color: '#00ffff', icon: '📚' },
              { label: 'Active Quests', value: activeQuests, color: '#00ff88', icon: '✅' },
              { label: 'Custom Quests', value: customQuests, color: '#9945ff', icon: '✨' },
              { label: 'Topics', value: TOPICS.length, color: '#ff6a00', icon: '🎯' },
            ].map(s => (
              <NeonCard key={s.label} className="text-center">
                <div className="text-2xl mb-1">{s.icon}</div>
                <div className="font-display text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
                <div className="text-xs text-gray-400 font-mono">{s.label}</div>
              </NeonCard>
            ))}
          </div>
          <NeonCard>
            <h3 className="font-display text-base text-white mb-4">Quest Distribution by Topic</h3>
            {topicBreakdown.map(t => (
              <div key={t.id} className="flex items-center gap-3 mb-3">
                <span className="text-xl w-8">{t.icon}</span>
                <div className="flex-1">
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span style={{ color: t.color }}>{t.label}</span>
                    <span className="text-gray-400">{t.count} quests</span>
                  </div>
                  <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${(t.count / Math.max(totalQuests, 1)) * 100}%`, background: t.color }} />
                  </div>
                </div>
              </div>
            ))}
          </NeonCard>
        </div>
      )}

      {/* Create Quest */}
      {tab === 'create' && (
        <CreateQuestForm
          onSave={(q) => { addQuest(q); setTab('manage') }}
          authorId={profile?.id ?? 'admin'}
          allQuests={quests}
        />
      )}

      {/* Manage */}
      {tab === 'manage' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {quests.map(q => {
            const topic = TOPICS.find(t => t.id === q.topicId)
            return (
              <NeonCard key={q.id}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span>{topic?.icon}</span>
                    <DifficultyBadge difficulty={q.difficulty} />
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => updateQuest(q.id, { isActive: !q.isActive })}
                      className="text-xs px-2 py-0.5 rounded font-mono cursor-pointer transition-colors"
                      style={q.isActive
                        ? { color: '#00ff88', background: 'rgba(0,255,136,0.1)' }
                        : { color: '#6b7280', background: 'rgba(255,255,255,0.05)' }}
                    >
                      {q.isActive ? 'Active' : 'Inactive'}
                    </button>
                    {q.authorId !== 'system' && (
                      <button
                        onClick={() => deleteQuest(q.id)}
                        className="text-xs px-2 py-0.5 rounded font-mono cursor-pointer text-red-400 hover:bg-red-500/10"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
                <div className="font-display text-sm text-white mb-1">{q.title}</div>
                <div className="text-xs text-gray-400 font-mono mb-2 line-clamp-2">{q.description}</div>
                <div className="flex items-center gap-3 text-xs font-mono text-gray-500">
                  <span>❓ {q.questions.length}Q</span>
                  <span>⚡ {q.xpReward} XP</span>
                  <span>{q.authorId === 'system' ? '🔒 Built-in' : '✨ Custom'}</span>
                </div>
                <div className="mt-1 text-xs text-gray-600 font-mono">{q.questions.map(qq => qq.type).join(' · ')}</div>
              </NeonCard>
            )
          })}
        </div>
      )}

      {/* Import JSON */}
      {tab === 'import' && (
        <ImportPanel onImport={(qs) => { qs.forEach(q => addQuest(q)); setTab('manage') }} />
      )}

      {/* Resources */}
      {tab === 'resources' && <ResourcesTab />}
    </div>
  )
}

// ─── Create Quest Form ─────────────────────────────────────────────────────────
function CreateQuestForm({
  onSave, authorId, allQuests,
}: {
  onSave: (q: Quest) => void
  authorId: string
  allQuests: Quest[]
}) {
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [lore, setLore] = useState('')
  const [topicId, setTopicId] = useState<TopicId | ''>('')
  const [difficulty, setDifficulty] = useState<QuestDifficulty | ''>('')
  const [xpReward, setXpReward] = useState(200)
  const [estimatedMinutes, setEstimatedMinutes] = useState(10)
  const [timeLimitSeconds, setTimeLimitSeconds] = useState(600)
  const [passingScore, setPassingScore] = useState(70)
  const [tags, setTags] = useState('')
  const [prerequisites, setPrerequisites] = useState<string[]>([])
  const [personaRelevance, setPersonaRelevance] = useState<PersonaRelevance>({
    software_engineer: 'recommended',
    sre: 'recommended',
    ops: 'optional',
    product_manager: 'optional',
  })
  const [questions, setQuestions] = useState<Question[]>([])
  const [showTypeSelector, setShowTypeSelector] = useState(false)

  const addQuestion = (type: QuestionType) => {
    setQuestions(prev => [...prev, makeDefault(type)])
    setShowTypeSelector(false)
  }

  const updateQuestion = (idx: number, q: Question) =>
    setQuestions(prev => prev.map((old, i) => i === idx ? q : old))

  const removeQuestion = (idx: number) =>
    setQuestions(prev => prev.filter((_, i) => i !== idx))

  const moveQuestion = (idx: number, dir: -1 | 1) => {
    setQuestions(prev => {
      const arr = [...prev]
      const t = idx + dir
      if (t < 0 || t >= arr.length) return arr
      ;[arr[idx], arr[t]] = [arr[t], arr[idx]]
      return arr
    })
  }

  const handleSave = () => {
    if (!title || !topicId || !difficulty || questions.length === 0) return
    onSave({
      id: uuidv4(),
      title,
      description: desc,
      loreText: lore,
      topicId: topicId as TopicId,
      difficulty: difficulty as QuestDifficulty,
      estimatedMinutes,
      xpReward,
      bonusXP: Math.round(xpReward * 0.3),
      passingScore,
      timeLimitSeconds,
      personaRelevance,
      prerequisites,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean),
      questions,
      isActive: true,
      createdAt: Date.now(),
      authorId,
    })
  }

  const isValid = title && topicId && difficulty && questions.length > 0

  return (
    <div className="space-y-6">
      {/* Quest Metadata */}
      <NeonCard glowColor="magenta">
        <h3 className="font-display text-base text-fuchsia-300 mb-4">Quest Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={lbl}>Title *</label>
            <input value={title} onChange={e => setTitle(e.target.value)} className={inp} placeholder="Quest title..." />
          </div>
          <div>
            <label className={lbl}>Topic *</label>
            <select value={topicId} onChange={e => setTopicId(e.target.value as TopicId)} className={sel}>
              <option value="">Select topic...</option>
              {TOPICS.map(t => <option key={t.id} value={t.id}>{t.icon} {t.label}</option>)}
            </select>
          </div>
          <div>
            <label className={lbl}>Difficulty *</label>
            <select value={difficulty} onChange={e => setDifficulty(e.target.value as QuestDifficulty)} className={sel}>
              <option value="">Select difficulty...</option>
              {Object.entries(DIFFICULTY_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
          <div>
            <label className={lbl}>XP Reward</label>
            <input type="number" value={xpReward} onChange={e => setXpReward(+e.target.value)} min={50} max={1000} className={inp} />
          </div>
          <div>
            <label className={lbl}>Passing Score %</label>
            <input type="number" value={passingScore} onChange={e => setPassingScore(+e.target.value)} min={40} max={100} className={inp} />
          </div>
          <div>
            <label className={lbl}>Time Limit (seconds)</label>
            <input type="number" value={timeLimitSeconds} onChange={e => setTimeLimitSeconds(+e.target.value)} min={120} className={inp} />
          </div>
          <div>
            <label className={lbl}>Estimated Minutes</label>
            <input type="number" value={estimatedMinutes} onChange={e => setEstimatedMinutes(+e.target.value)} min={1} max={60} className={inp} />
          </div>
          <div>
            <label className={lbl}>Tags (comma-separated)</label>
            <input value={tags} onChange={e => setTags(e.target.value)} className={inp} placeholder="prompt-engineering, llm, ..." />
          </div>
          <div className="md:col-span-2">
            <label className={lbl}>Description</label>
            <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={2} className={`${inp} resize-none`} placeholder="Quest description..." />
          </div>
          <div className="md:col-span-2">
            <label className={lbl}>Lore Text (optional intro narrative)</label>
            <textarea value={lore} onChange={e => setLore(e.target.value)} rows={2} className={`${inp} resize-none`} placeholder="Immersive narrative..." />
          </div>
        </div>
      </NeonCard>

      {/* Role Targeting */}
      <NeonCard glowColor="purple">
        <h3 className="font-display text-sm text-purple-300 mb-3">Role Targeting</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {PERSONAS.map(p => (
            <div key={p.id} className="flex items-center gap-3 bg-white/5 rounded-lg px-3 py-2">
              <span className="text-lg w-7">{p.icon}</span>
              <span className="text-xs text-gray-300 font-mono flex-1">{p.label}</span>
              <div className="flex gap-1">
                {(['required', 'recommended', 'optional'] as const).map(level => (
                  <button
                    key={level}
                    onClick={() => setPersonaRelevance(prev => ({ ...prev, [p.id]: level }))}
                    className="text-xs px-2 py-0.5 rounded font-mono cursor-pointer transition-all"
                    style={personaRelevance[p.id] === level ? {
                      background: level === 'required' ? 'rgba(239,68,68,0.2)' : level === 'recommended' ? 'rgba(0,255,136,0.15)' : 'rgba(255,255,255,0.08)',
                      color: level === 'required' ? '#f87171' : level === 'recommended' ? '#00ff88' : '#9ca3af',
                      border: '1px solid currentColor',
                    } : { color: '#4b5563', border: '1px solid #1f2937' }}
                  >
                    {level === 'required' ? '★' : level === 'recommended' ? '◆' : '○'} {level}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </NeonCard>

      {/* Prerequisites */}
      {allQuests.length > 0 && (
        <NeonCard glowColor="none">
          <h3 className="font-display text-sm text-gray-300 mb-3">Prerequisites <span className="text-gray-600">(optional — unlocks after these are completed)</span></h3>
          <div className="flex flex-wrap gap-2">
            {allQuests.map(q => (
              <button
                key={q.id}
                onClick={() => setPrerequisites(prev =>
                  prev.includes(q.id) ? prev.filter(id => id !== q.id) : [...prev, q.id]
                )}
                className="text-xs px-3 py-1 rounded font-mono cursor-pointer transition-all"
                style={prerequisites.includes(q.id)
                  ? { background: 'rgba(0,255,255,0.1)', color: '#00ffff', border: '1px solid #00ffff66' }
                  : { background: 'rgba(255,255,255,0.05)', color: '#6b7280', border: '1px solid #1f2937' }}
              >
                {q.title}
              </button>
            ))}
          </div>
        </NeonCard>
      )}

      {/* Questions */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display text-base text-white">Questions ({questions.length})</h3>
          <NeonButton onClick={() => setShowTypeSelector(v => !v)} variant="ghost" size="sm">
            ➕ Add Question
          </NeonButton>
        </div>

        {showTypeSelector && (
          <NeonCard className="mb-4 border-fuchsia-500/30">
            <div className="flex items-center justify-between mb-3">
              <span className="font-display text-sm text-fuchsia-300">Select Question Type</span>
              <button onClick={() => setShowTypeSelector(false)} className="text-gray-500 hover:text-gray-300 cursor-pointer text-sm">✕</button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {Q_TYPES.map(qt => (
                <button
                  key={qt.type}
                  onClick={() => addQuestion(qt.type)}
                  className="flex flex-col items-center gap-1 p-3 rounded-lg bg-white/5 hover:bg-fuchsia-500/10 border border-white/10 hover:border-fuchsia-400/40 cursor-pointer transition-all text-center"
                >
                  <span className="text-2xl">{qt.icon}</span>
                  <span className="text-xs text-white font-mono">{qt.label}</span>
                  <span className="text-xs text-gray-500">{qt.desc}</span>
                </button>
              ))}
            </div>
          </NeonCard>
        )}

        <div className="space-y-4">
          {questions.map((q, qi) => (
            <QuestionEditor
              key={q.id}
              question={q}
              index={qi}
              total={questions.length}
              onChange={(updated) => updateQuestion(qi, updated)}
              onRemove={() => removeQuestion(qi)}
              onMove={(dir) => moveQuestion(qi, dir)}
            />
          ))}
        </div>
      </div>

      {questions.length > 0 && (
        <NeonButton onClick={handleSave} disabled={!isValid} variant="magenta" size="lg" fullWidth>
          🚀 Publish Quest
        </NeonButton>
      )}
    </div>
  )
}

// ─── Question Editor (dispatcher) ─────────────────────────────────────────────
function QuestionEditor({
  question, index, total, onChange, onRemove, onMove,
}: {
  question: Question
  index: number
  total: number
  onChange: (q: Question) => void
  onRemove: () => void
  onMove: (dir: -1 | 1) => void
}) {
  const qt = Q_TYPES.find(t => t.type === question.type)!
  return (
    <NeonCard className="border-fuchsia-500/20">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span>{qt.icon}</span>
          <span className="font-display text-sm text-fuchsia-300">Q{index + 1}: {qt.label}</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => onMove(-1)} disabled={index === 0} className="text-gray-500 hover:text-gray-300 disabled:opacity-30 cursor-pointer px-1">↑</button>
          <button onClick={() => onMove(1)} disabled={index === total - 1} className="text-gray-500 hover:text-gray-300 disabled:opacity-30 cursor-pointer px-1">↓</button>
          <button onClick={onRemove} className="text-xs text-red-400 hover:text-red-300 cursor-pointer ml-2">Remove</button>
        </div>
      </div>

      {/* Shared: prompt */}
      <div className="mb-3">
        <label className={lbl}>Question Prompt *</label>
        <textarea
          value={question.prompt}
          onChange={e => onChange({ ...question, prompt: e.target.value } as Question)}
          rows={2}
          className={`${inp} resize-none`}
          placeholder="What is being asked..."
        />
      </div>

      {/* Points */}
      <div className="flex items-center gap-2 mb-3">
        <div className="w-32">
          <label className={lbl}>Points</label>
          <input type="number" value={question.points} onChange={e => onChange({ ...question, points: +e.target.value } as Question)} min={5} max={100} className={inp} />
        </div>
      </div>

      {/* Type-specific */}
      {question.type === 'mcq' && <MCQEditor q={question} onChange={onChange} />}
      {question.type === 'scenario' && <ScenarioEditor q={question} onChange={onChange} />}
      {question.type === 'code_review' && <CodeReviewEditor q={question} onChange={onChange} />}
      {question.type === 'drag_drop' && <DragDropEditor q={question} onChange={onChange} />}
      {question.type === 'ranking' && <RankingEditor q={question} onChange={onChange} />}

      {/* Shared: explanation */}
      <div className="mt-3">
        <label className={lbl}>Explanation (shown after answer)</label>
        <textarea
          value={question.explanation}
          onChange={e => onChange({ ...question, explanation: e.target.value } as Question)}
          rows={2}
          className={`${inp} resize-none`}
          placeholder="Why this is the correct answer..."
        />
      </div>
    </NeonCard>
  )
}

// ─── MCQ Editor ────────────────────────────────────────────────────────────────
function MCQEditor({ q, onChange }: { q: MCQQuestion; onChange: (q: Question) => void }) {
  return (
    <div className="space-y-3">
      <label className="flex items-center gap-2 cursor-pointer w-fit">
        <input
          type="checkbox"
          checked={q.multiSelect}
          onChange={e => onChange({ ...q, multiSelect: e.target.checked })}
          className="accent-fuchsia-400"
        />
        <span className="text-xs text-gray-400 font-mono">Multi-select (allow multiple correct answers)</span>
      </label>
      <div>
        <label className={lbl}>Options — click circle to mark correct</label>
        <div className="space-y-2">
          {q.options.map(opt => (
            <div key={opt.id} className="flex items-center gap-2">
              <button
                onClick={() => {
                  if (q.multiSelect) {
                    onChange({ ...q, options: q.options.map(o => o.id === opt.id ? { ...o, isCorrect: !o.isCorrect } : o) })
                  } else {
                    onChange({ ...q, options: q.options.map(o => ({ ...o, isCorrect: o.id === opt.id })) })
                  }
                }}
                className="w-5 h-5 rounded-full border-2 flex-shrink-0 cursor-pointer transition-all"
                style={opt.isCorrect ? { borderColor: '#00ff88', background: '#00ff88' } : { borderColor: '#374151' }}
              />
              <input
                value={opt.text}
                onChange={e => onChange({ ...q, options: q.options.map(o => o.id === opt.id ? { ...o, text: e.target.value } : o) })}
                className="flex-1 bg-black/40 border border-white/10 rounded px-2 py-1 text-white font-mono text-xs focus:outline-none focus:border-fuchsia-400"
                placeholder={`Option ${opt.id.toUpperCase()}...`}
              />
              {q.options.length > 2 && (
                <button onClick={() => onChange({ ...q, options: q.options.filter(o => o.id !== opt.id) })} className="text-red-500 hover:text-red-400 text-xs cursor-pointer">✕</button>
              )}
            </div>
          ))}
        </div>
        <button
          onClick={() => onChange({ ...q, options: [...q.options, { id: uuidv4().slice(0, 4), text: '', isCorrect: false }] })}
          className="mt-2 text-xs text-fuchsia-400 hover:text-fuchsia-300 cursor-pointer font-mono"
        >
          + Add option
        </button>
      </div>
    </div>
  )
}

// ─── Scenario Editor ───────────────────────────────────────────────────────────
function ScenarioEditor({ q, onChange }: { q: ScenarioQuestion; onChange: (q: Question) => void }) {
  return (
    <div className="space-y-3">
      <div>
        <label className={lbl}>Scenario Description *</label>
        <textarea
          value={q.scenario}
          onChange={e => onChange({ ...q, scenario: e.target.value })}
          rows={3}
          className={`${inp} resize-none`}
          placeholder="Set the scene — describe the situation the user finds themselves in..."
        />
      </div>
      <div>
        <label className={lbl}>Options — click circle for correct answer, fill consequence for each</label>
        <div className="space-y-3">
          {q.options.map(opt => (
            <div key={opt.id} className="flex gap-2 items-start">
              <button
                onClick={() => onChange({ ...q, options: q.options.map(o => ({ ...o, isCorrect: o.id === opt.id })) })}
                className="w-5 h-5 mt-2 rounded-full border-2 flex-shrink-0 cursor-pointer transition-all"
                style={opt.isCorrect ? { borderColor: '#00ff88', background: '#00ff88' } : { borderColor: '#374151' }}
              />
              <div className="flex-1 space-y-1">
                <input
                  value={opt.text}
                  onChange={e => onChange({ ...q, options: q.options.map(o => o.id === opt.id ? { ...o, text: e.target.value } : o) })}
                  className="w-full bg-black/40 border border-white/10 rounded px-2 py-1 text-white font-mono text-xs focus:outline-none focus:border-fuchsia-400"
                  placeholder="Option text..."
                />
                <input
                  value={opt.consequence}
                  onChange={e => onChange({ ...q, options: q.options.map(o => o.id === opt.id ? { ...o, consequence: e.target.value } : o) })}
                  className="w-full bg-black/40 border border-white/10 rounded px-2 py-1 text-yellow-400/80 font-mono text-xs focus:outline-none focus:border-yellow-500 placeholder-yellow-900"
                  placeholder="Consequence shown after selection..."
                />
              </div>
              {q.options.length > 2 && (
                <button onClick={() => onChange({ ...q, options: q.options.filter(o => o.id !== opt.id) })} className="text-red-500 text-xs cursor-pointer mt-2">✕</button>
              )}
            </div>
          ))}
        </div>
        <button
          onClick={() => onChange({ ...q, options: [...q.options, { id: uuidv4().slice(0, 4), text: '', isCorrect: false, consequence: '' }] })}
          className="mt-2 text-xs text-fuchsia-400 hover:text-fuchsia-300 cursor-pointer font-mono"
        >
          + Add option
        </button>
      </div>
    </div>
  )
}

// ─── Code Review Editor ────────────────────────────────────────────────────────
function CodeReviewEditor({ q, onChange }: { q: CodeReviewQuestion; onChange: (q: Question) => void }) {
  type Issue = CodeReviewQuestion['issues'][number]

  const addIssue = () => {
    const newIssue: Issue = { id: uuidv4(), lineNumbers: [1], description: '', severity: 'warning' }
    onChange({ ...q, issues: [...q.issues, newIssue] })
  }

  const updateIssue = (issueId: string, update: Partial<Issue>) =>
    onChange({ ...q, issues: q.issues.map(i => i.id === issueId ? { ...i, ...update } : i) })

  const removeIssue = (issueId: string) =>
    onChange({ ...q, issues: q.issues.filter(i => i.id !== issueId), correctIssueIds: q.correctIssueIds.filter(id => id !== issueId) })

  const toggleCorrect = (issueId: string) =>
    onChange({ ...q, correctIssueIds: q.correctIssueIds.includes(issueId) ? q.correctIssueIds.filter(id => id !== issueId) : [...q.correctIssueIds, issueId] })

  return (
    <div className="space-y-3">
      <div className="w-48">
        <label className={lbl}>Language</label>
        <select value={q.language} onChange={e => onChange({ ...q, language: e.target.value })} className={sel}>
          {['python', 'javascript', 'typescript', 'go', 'bash', 'yaml', 'json'].map(l => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
      </div>
      <div>
        <label className={lbl}>Code Snippet *</label>
        <textarea
          value={q.codeSnippet}
          onChange={e => onChange({ ...q, codeSnippet: e.target.value })}
          rows={8}
          className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-green-300 font-mono text-xs focus:outline-none focus:border-fuchsia-400 resize-y"
          placeholder="Paste code here..."
          spellCheck={false}
        />
      </div>
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className={lbl}>Issues <span className="text-gray-600">(check = correct issue to identify)</span></label>
          <button onClick={addIssue} className="text-xs text-fuchsia-400 hover:text-fuchsia-300 cursor-pointer font-mono">+ Add Issue</button>
        </div>
        {q.issues.length === 0 && (
          <p className="text-xs text-gray-600 font-mono">No issues yet. Add issues and check which ones users need to find.</p>
        )}
        <div className="space-y-2">
          {q.issues.map(issue => (
            <div key={issue.id} className="flex gap-2 items-start bg-white/5 rounded-lg p-2">
              <input
                type="checkbox"
                checked={q.correctIssueIds.includes(issue.id)}
                onChange={() => toggleCorrect(issue.id)}
                className="mt-1 accent-fuchsia-400 cursor-pointer"
                title="Mark as issue users must identify"
              />
              <div className="flex-1 space-y-1">
                <div className="flex gap-2">
                  <input
                    value={issue.lineNumbers.join(',')}
                    onChange={e => updateIssue(issue.id, { lineNumbers: e.target.value.split(',').map(n => parseInt(n.trim())).filter(n => !isNaN(n)) })}
                    className="w-28 bg-black/40 border border-white/10 rounded px-2 py-1 text-white font-mono text-xs focus:outline-none focus:border-fuchsia-400"
                    placeholder="Lines: 3,7"
                  />
                  <select
                    value={issue.severity}
                    onChange={e => updateIssue(issue.id, { severity: e.target.value as Issue['severity'] })}
                    className="bg-[#0d1117] border border-white/10 rounded px-2 py-1 text-white font-mono text-xs focus:outline-none"
                  >
                    <option value="critical">🔴 Critical</option>
                    <option value="warning">🟡 Warning</option>
                    <option value="info">🔵 Info</option>
                  </select>
                </div>
                <input
                  value={issue.description}
                  onChange={e => updateIssue(issue.id, { description: e.target.value })}
                  className="w-full bg-black/40 border border-white/10 rounded px-2 py-1 text-white font-mono text-xs focus:outline-none focus:border-fuchsia-400"
                  placeholder="Issue description..."
                />
              </div>
              <button onClick={() => removeIssue(issue.id)} className="text-red-500 text-xs cursor-pointer">✕</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─── Drag & Drop Editor ────────────────────────────────────────────────────────
function DragDropEditor({ q, onChange }: { q: DragDropQuestion; onChange: (q: Question) => void }) {
  const addPair = () => {
    const newItem = { id: uuidv4(), label: '' }
    const newTarget = { id: uuidv4(), label: '', acceptsItemId: newItem.id }
    onChange({ ...q, items: [...q.items, newItem], targets: [...q.targets, newTarget] })
  }

  const removeItem = (itemId: string) =>
    onChange({ ...q, items: q.items.filter(i => i.id !== itemId), targets: q.targets.filter(t => t.acceptsItemId !== itemId) })

  return (
    <div className="space-y-4">
      <p className="text-xs text-gray-500 font-mono">Define item/target pairs. Each target has a dropdown to specify which item belongs there.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={lbl}>Draggable Items</label>
          <div className="space-y-2">
            {q.items.map((item, idx) => (
              <div key={item.id} className="flex gap-2 items-center">
                <span className="text-xs text-gray-500 font-mono w-5">{idx + 1}.</span>
                <input
                  value={item.label}
                  onChange={e => onChange({ ...q, items: q.items.map(i => i.id === item.id ? { ...i, label: e.target.value } : i) })}
                  className="flex-1 bg-black/40 border border-white/10 rounded px-2 py-1 text-cyan-300 font-mono text-xs focus:outline-none focus:border-fuchsia-400"
                  placeholder={`Item ${idx + 1}...`}
                />
                {q.items.length > 2 && (
                  <button onClick={() => removeItem(item.id)} className="text-red-500 text-xs cursor-pointer">✕</button>
                )}
              </div>
            ))}
          </div>
        </div>
        <div>
          <label className={lbl}>Drop Targets — select which item belongs here</label>
          <div className="space-y-2">
            {q.targets.map((target, idx) => (
              <div key={target.id} className="flex gap-2 items-center">
                <span className="text-xs text-gray-500 font-mono w-5">{idx + 1}.</span>
                <input
                  value={target.label}
                  onChange={e => onChange({ ...q, targets: q.targets.map(t => t.id === target.id ? { ...t, label: e.target.value } : t) })}
                  className="flex-1 bg-black/40 border border-white/10 rounded px-2 py-1 text-purple-300 font-mono text-xs focus:outline-none focus:border-fuchsia-400"
                  placeholder={`Target label...`}
                />
                <select
                  value={target.acceptsItemId}
                  onChange={e => onChange({ ...q, targets: q.targets.map(t => t.id === target.id ? { ...t, acceptsItemId: e.target.value } : t) })}
                  className="bg-[#0d1117] border border-white/10 rounded px-2 py-1 text-white font-mono text-xs focus:outline-none"
                >
                  <option value="">— item —</option>
                  {q.items.map((it, ii) => <option key={it.id} value={it.id}>{it.label || `Item ${ii + 1}`}</option>)}
                </select>
              </div>
            ))}
          </div>
        </div>
      </div>
      <button onClick={addPair} className="text-xs text-fuchsia-400 hover:text-fuchsia-300 cursor-pointer font-mono">+ Add item / target pair</button>
    </div>
  )
}

// ─── Ranking Editor ────────────────────────────────────────────────────────────
function RankingEditor({ q, onChange }: { q: RankingQuestion; onChange: (q: Question) => void }) {
  const moveItem = (idx: number, dir: -1 | 1) => {
    const items = [...q.items]
    const t = idx + dir
    if (t < 0 || t >= items.length) return
    ;[items[idx], items[t]] = [items[t], items[idx]]
    onChange({ ...q, items, correctOrder: items.map(i => i.id) })
  }

  const addItem = () => {
    const newItem = { id: uuidv4(), label: '' }
    const items = [...q.items, newItem]
    onChange({ ...q, items, correctOrder: items.map(i => i.id) })
  }

  const removeItem = (itemId: string) => {
    const items = q.items.filter(i => i.id !== itemId)
    onChange({ ...q, items, correctOrder: items.map(i => i.id) })
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-gray-400 font-mono">Use ↑↓ to set the correct order. The order you arrange items here is the correct answer.</p>
      <div className="space-y-2">
        {q.items.map((item, idx) => (
          <div key={item.id} className="flex items-center gap-2">
            <span className="text-xs text-gray-500 font-mono w-5 text-right">{idx + 1}.</span>
            <input
              value={item.label}
              onChange={e => onChange({ ...q, items: q.items.map(i => i.id === item.id ? { ...i, label: e.target.value } : i) })}
              className="flex-1 bg-black/40 border border-white/10 rounded px-2 py-1 text-white font-mono text-xs focus:outline-none focus:border-fuchsia-400"
              placeholder={`Item ${idx + 1}...`}
            />
            <button onClick={() => moveItem(idx, -1)} disabled={idx === 0} className="text-gray-500 hover:text-gray-300 disabled:opacity-30 cursor-pointer px-1">↑</button>
            <button onClick={() => moveItem(idx, 1)} disabled={idx === q.items.length - 1} className="text-gray-500 hover:text-gray-300 disabled:opacity-30 cursor-pointer px-1">↓</button>
            {q.items.length > 2 && (
              <button onClick={() => removeItem(item.id)} className="text-red-500 text-xs cursor-pointer">✕</button>
            )}
          </div>
        ))}
      </div>
      <button onClick={addItem} className="text-xs text-fuchsia-400 hover:text-fuchsia-300 cursor-pointer font-mono">+ Add item</button>
    </div>
  )
}

// ─── Import JSON Panel ─────────────────────────────────────────────────────────
function ImportPanel({ onImport }: { onImport: (quests: Quest[]) => void }) {
  const [json, setJson] = useState('')
  const [error, setError] = useState('')
  const [preview, setPreview] = useState<Quest[] | null>(null)

  const validate = () => {
    try {
      setError('')
      const parsed = JSON.parse(json)
      const arr: Quest[] = Array.isArray(parsed) ? parsed : [parsed]
      const invalid = arr.filter(q => !q.title || !q.topicId || !q.questions)
      if (invalid.length > 0) {
        setError(`${invalid.length} quest(s) missing required fields: title, topicId, questions`)
        return
      }
      const normalized: Quest[] = arr.map(q => ({
        ...q,
        id: q.id || uuidv4(),
        questions: (q.questions as Question[]).map(qq => ({ ...qq, id: qq.id || uuidv4() })),
        isActive: q.isActive ?? true,
        createdAt: q.createdAt || Date.now(),
        authorId: q.authorId || 'import',
        bonusXP: q.bonusXP ?? Math.round((q.xpReward ?? 200) * 0.3),
        passingScore: q.passingScore ?? 70,
        timeLimitSeconds: q.timeLimitSeconds ?? 600,
        estimatedMinutes: q.estimatedMinutes ?? 10,
        prerequisites: q.prerequisites ?? [],
        tags: q.tags ?? [],
        personaRelevance: q.personaRelevance ?? {
          software_engineer: 'recommended',
          sre: 'recommended',
          ops: 'optional',
          product_manager: 'optional',
        },
      }))
      setPreview(normalized)
    } catch {
      setError('Invalid JSON — check syntax and try again.')
    }
  }

  return (
    <div className="space-y-4">
      <NeonCard glowColor="cyan">
        <h3 className="font-display text-base text-cyan-300 mb-1">Import Quests via JSON</h3>
        <p className="text-xs text-gray-400 font-mono mb-4">
          Paste a JSON array (or single object). Required fields: <span className="text-cyan-400">title</span>, <span className="text-cyan-400">topicId</span>, <span className="text-cyan-400">difficulty</span>, <span className="text-cyan-400">questions</span>.
        </p>
        <textarea
          value={json}
          onChange={e => { setJson(e.target.value); setPreview(null); setError('') }}
          rows={14}
          className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-green-300 font-mono text-xs focus:outline-none focus:border-cyan-400 resize-y"
          placeholder={'[\n  {\n    "title": "My Quest",\n    "topicId": "gen_ai",\n    "difficulty": "bronze",\n    "xpReward": 200,\n    "questions": [\n      {\n        "type": "mcq",\n        "prompt": "...",\n        "explanation": "...",\n        "points": 25,\n        "multiSelect": false,\n        "options": [\n          { "id": "a", "text": "...", "isCorrect": false },\n          { "id": "b", "text": "...", "isCorrect": true }\n        ]\n      }\n    ]\n  }\n]'}
          spellCheck={false}
        />
        {error && <p className="text-red-400 text-xs font-mono mt-2">⚠ {error}</p>}
        <div className="flex gap-3 mt-3 flex-wrap">
          <NeonButton onClick={validate} variant="cyan" size="sm" disabled={!json.trim()}>
            🔍 Validate & Preview
          </NeonButton>
          {preview && (
            <NeonButton onClick={() => onImport(preview)} variant="green" size="sm">
              ✅ Import {preview.length} Quest{preview.length !== 1 ? 's' : ''}
            </NeonButton>
          )}
        </div>
      </NeonCard>

      {preview && (
        <div className="space-y-3">
          <h4 className="font-display text-sm text-green-300">Preview — {preview.length} quest{preview.length !== 1 ? 's' : ''} ready to import</h4>
          {preview.map((q, i) => (
            <NeonCard key={i} glowColor="green" className="border-green-500/20">
              <div className="flex items-center gap-3 mb-1">
                <DifficultyBadge difficulty={q.difficulty} />
                <span className="text-xs text-gray-400 font-mono">{q.topicId}</span>
                <span className="text-xs text-gray-500 font-mono">{q.questions.length} question{q.questions.length !== 1 ? 's' : ''}</span>
              </div>
              <div className="font-display text-sm text-white">{q.title}</div>
              {q.description && <div className="text-xs text-gray-400 font-mono mt-1 line-clamp-1">{q.description}</div>}
              <div className="text-xs text-gray-600 font-mono mt-2">Types: {q.questions.map((qq: Question) => qq.type).join(' · ')}</div>
            </NeonCard>
          ))}
        </div>
      )}

      {/* Schema reference */}
      <NeonCard glowColor="none" className="border-white/5">
        <h4 className="font-display text-xs text-gray-500 uppercase tracking-wider mb-3">Schema Reference</h4>
        <div className="space-y-3 text-xs font-mono">
          <div>
            <span className="text-gray-500">topicId: </span>
            {['gen_ai', 'agent_building', 'mcp', 'claude_code'].map(t => (
              <code key={t} className="mr-1 bg-white/5 text-cyan-400 px-1.5 py-0.5 rounded">{t}</code>
            ))}
          </div>
          <div>
            <span className="text-gray-500">difficulty: </span>
            {['bronze', 'silver', 'gold', 'platinum'].map(d => (
              <code key={d} className="mr-1 bg-white/5 text-yellow-400 px-1.5 py-0.5 rounded">{d}</code>
            ))}
          </div>
          <div>
            <span className="text-gray-500">question types: </span>
            {['mcq', 'scenario', 'code_review', 'drag_drop', 'ranking'].map(t => (
              <code key={t} className="mr-1 bg-white/5 text-fuchsia-400 px-1.5 py-0.5 rounded">{t}</code>
            ))}
          </div>
        </div>
      </NeonCard>
    </div>
  )
}

// ─── Resources Tab ─────────────────────────────────────────────────────────────
function ResourcesTab() {
  const { resources, addResource, updateResource, deleteResource } = useResourceStore()
  const [filterTopic, setFilterTopic] = useState<string>('all')
  const [filterLevel, setFilterLevel] = useState<string>('all')
  const [filterType, setFilterType] = useState<string>('all')
  const [showForm, setShowForm] = useState(false)

  // New resource form state
  const [title, setTitle] = useState('')
  const [provider, setProvider] = useState('')
  const [url, setUrl] = useState('')
  const [type, setType] = useState<ResourceType>('free')
  const [topicId, setTopicId] = useState<LearningResource['topicId']>('gen_ai')
  const [level, setLevel] = useState<ResourceLevel>('beginner')
  const [description, setDescription] = useState('')
  const [duration, setDuration] = useState('')
  const [tags, setTags] = useState('')

  const filtered = resources.filter(r => {
    if (filterTopic !== 'all' && r.topicId !== filterTopic) return false
    if (filterLevel !== 'all' && r.level !== filterLevel) return false
    if (filterType !== 'all' && r.type !== filterType) return false
    return true
  })

  const handleAdd = () => {
    if (!title || !provider || !url) return
    const resource: LearningResource = {
      id: uuidv4(),
      title, provider, url, type, topicId, level, description,
      durationHours: duration ? +duration : undefined,
      tags: tags.split(',').map(t => t.trim()).filter(Boolean),
      isActive: true,
    }
    addResource(resource)
    setTitle(''); setProvider(''); setUrl(''); setDescription(''); setDuration(''); setTags('')
    setShowForm(false)
  }

  const typeColor = (t: ResourceType) =>
    t === 'free' ? { color: '#00ff88', bg: 'rgba(0,255,136,0.1)' } :
    t === 'paid' ? { color: '#fbbf24', bg: 'rgba(251,191,36,0.1)' } :
    { color: '#00ffff', bg: 'rgba(0,255,255,0.1)' }

  const levelColor = (l: ResourceLevel) =>
    l === 'beginner' ? '#6ee7b7' : l === 'intermediate' ? '#60a5fa' : '#c084fc'

  const topicLabel = (id: string) =>
    ({ gen_ai: '🤖 Gen AI', agent_building: '🤖 Agents', mcp: '🔌 MCP', claude_code: '💻 Claude Code', general: '🌐 General' })[id] ?? id

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <select value={filterTopic} onChange={e => setFilterTopic(e.target.value)} className="bg-[#0d1117] border border-white/10 rounded-lg px-3 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-cyan-400">
          <option value="all">All Topics</option>
          {['gen_ai', 'agent_building', 'mcp', 'claude_code', 'general'].map(t => <option key={t} value={t}>{topicLabel(t)}</option>)}
        </select>
        <select value={filterLevel} onChange={e => setFilterLevel(e.target.value)} className="bg-[#0d1117] border border-white/10 rounded-lg px-3 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-cyan-400">
          <option value="all">All Levels</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
        <select value={filterType} onChange={e => setFilterType(e.target.value)} className="bg-[#0d1117] border border-white/10 rounded-lg px-3 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-cyan-400">
          <option value="all">All Types</option>
          <option value="free">Free</option>
          <option value="paid">Paid</option>
          <option value="freemium">Freemium</option>
        </select>
        <span className="text-xs text-gray-500 font-mono ml-auto">{filtered.length} resource{filtered.length !== 1 ? 's' : ''}</span>
        <NeonButton onClick={() => setShowForm(v => !v)} variant="cyan" size="sm">
          {showForm ? '✕ Cancel' : '➕ Add Resource'}
        </NeonButton>
      </div>

      {/* Add form */}
      {showForm && (
        <NeonCard glowColor="cyan">
          <h3 className="font-display text-sm text-cyan-300 mb-3">New Learning Resource</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div><label className={lbl}>Title *</label><input value={title} onChange={e => setTitle(e.target.value)} className={inp} placeholder="Course or article title..." /></div>
            <div><label className={lbl}>Provider *</label><input value={provider} onChange={e => setProvider(e.target.value)} className={inp} placeholder="DeepLearning.AI, Anthropic..." /></div>
            <div className="md:col-span-2"><label className={lbl}>URL *</label><input value={url} onChange={e => setUrl(e.target.value)} className={inp} placeholder="https://..." /></div>
            <div>
              <label className={lbl}>Topic</label>
              <select value={topicId} onChange={e => setTopicId(e.target.value as LearningResource['topicId'])} className={sel}>
                {(['gen_ai', 'agent_building', 'mcp', 'claude_code', 'general'] as const).map(t => <option key={t} value={t}>{topicLabel(t)}</option>)}
              </select>
            </div>
            <div>
              <label className={lbl}>Level</label>
              <select value={level} onChange={e => setLevel(e.target.value as ResourceLevel)} className={sel}>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className={lbl}>Type</label>
              <select value={type} onChange={e => setType(e.target.value as ResourceType)} className={sel}>
                <option value="free">Free</option>
                <option value="paid">Paid</option>
                <option value="freemium">Freemium</option>
              </select>
            </div>
            <div><label className={lbl}>Duration (hours, optional)</label><input type="number" value={duration} onChange={e => setDuration(e.target.value)} min={0} step={0.5} className={inp} placeholder="e.g. 2.5" /></div>
            <div className="md:col-span-2"><label className={lbl}>Description</label><textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} className={`${inp} resize-none`} placeholder="Brief description..." /></div>
            <div className="md:col-span-2"><label className={lbl}>Tags (comma-separated)</label><input value={tags} onChange={e => setTags(e.target.value)} className={inp} placeholder="rag, llm, hands-on..." /></div>
          </div>
          <NeonButton onClick={handleAdd} variant="cyan" size="sm" disabled={!title || !provider || !url} className="mt-3">
            ✅ Add Resource
          </NeonButton>
        </NeonCard>
      )}

      {/* Resource grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(r => {
          const tc = typeColor(r.type)
          return (
            <NeonCard key={r.id} glowColor="none" className={`border-white/10 ${!r.isActive ? 'opacity-50' : ''}`}>
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs px-2 py-0.5 rounded font-mono font-bold" style={{ color: tc.color, background: tc.bg }}>{r.type.toUpperCase()}</span>
                  <span className="text-xs font-mono" style={{ color: levelColor(r.level) }}>{r.level}</span>
                  <span className="text-xs text-gray-500 font-mono">{topicLabel(r.topicId)}</span>
                </div>
                <div className="flex gap-1 ml-2 flex-shrink-0">
                  <button onClick={() => updateResource(r.id, { isActive: !r.isActive })}
                    className="text-xs px-1.5 py-0.5 rounded font-mono cursor-pointer"
                    style={r.isActive ? { color: '#00ff88', background: 'rgba(0,255,136,0.08)' } : { color: '#4b5563', background: 'rgba(255,255,255,0.04)' }}>
                    {r.isActive ? '●' : '○'}
                  </button>
                  {!r.id.startsWith('r_') && (
                    <button onClick={() => deleteResource(r.id)} className="text-xs text-red-500 hover:text-red-400 cursor-pointer px-1">✕</button>
                  )}
                </div>
              </div>
              <div className="font-display text-sm text-white mb-1 leading-tight">{r.title}</div>
              <div className="text-xs text-cyan-400 font-mono mb-2">{r.provider}</div>
              <div className="text-xs text-gray-400 font-mono mb-3 line-clamp-2 leading-relaxed">{r.description}</div>
              {r.durationHours && <div className="text-xs text-gray-600 font-mono mb-2">⏱ {r.durationHours}h</div>}
              {r.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {r.tags.slice(0, 4).map(t => <span key={t} className="text-xs bg-white/5 text-gray-500 px-1.5 py-0.5 rounded font-mono">{t}</span>)}
                </div>
              )}
              <a href={r.url} target="_blank" rel="noopener noreferrer"
                className="text-xs text-cyan-400 hover:text-cyan-300 font-mono underline underline-offset-2">
                Open →
              </a>
            </NeonCard>
          )
        })}
      </div>
    </div>
  )
}
