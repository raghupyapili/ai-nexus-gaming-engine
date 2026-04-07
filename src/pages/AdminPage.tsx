import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { v4 as uuidv4 } from 'uuid'
import { useAdminStore, useQuestStore, useUserStore } from '../store'
import { TOPICS, DIFFICULTY_META } from '../lib/constants'
import { NeonCard, NeonButton, DifficultyBadge } from '../components/ui'
import type { Quest, TopicId, QuestDifficulty, MCQQuestion } from '../types'

export default function AdminPage() {
  const navigate = useNavigate()
  const { isAdminMode } = useAdminStore()
  const { quests, addQuest, deleteQuest, updateQuest } = useQuestStore()
  const { profile } = useUserStore()
  const [tab, setTab] = useState<'overview' | 'create' | 'manage'>('overview')
  const [creating, setCreating] = useState(false)

  if (!isAdminMode) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="text-4xl">🔒</div>
        <div className="text-gray-400 font-mono">Admin access required</div>
        <NeonButton onClick={() => navigate('/profile')} variant="ghost">Go to Profile →</NeonButton>
      </div>
    )
  }

  // Stats
  const totalQuests = quests.length
  const activeQuests = quests.filter(q => q.isActive).length
  const customQuests = quests.filter(q => q.authorId !== 'system').length
  const topicBreakdown = TOPICS.map(t => ({
    ...t, count: quests.filter(q => q.topicId === t.id).length
  }))

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-fuchsia-300 mb-1">Admin Dashboard</h1>
          <p className="text-gray-400 font-mono text-sm">Quest management and analytics</p>
        </div>
        <div className="flex gap-2">
          {(['overview', 'create', 'manage'] as const).map(t => (
            <NeonButton
              key={t}
              onClick={() => setTab(t)}
              variant={tab === t ? 'magenta' : 'ghost'}
              size="sm"
            >
              {t === 'overview' ? '📊 Overview' : t === 'create' ? '➕ Create Quest' : '🗂️ Manage'}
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
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(t.count / Math.max(totalQuests, 1)) * 100}%`,
                        background: t.color,
                      }}
                    />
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
          onSave={(q) => {
            addQuest(q)
            setTab('manage')
          }}
          authorId={profile?.id ?? 'admin'}
        />
      )}

      {/* Manage */}
      {tab === 'manage' && (
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {quests.map(q => {
              const topic = TOPICS.find(t => t.id === q.topicId)!
              return (
                <NeonCard key={q.id}>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span>{topic.icon}</span>
                      <DifficultyBadge difficulty={q.difficulty} />
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => updateQuest(q.id, { isActive: !q.isActive })}
                        className="text-xs px-2 py-0.5 rounded font-mono cursor-pointer transition-colors"
                        style={q.isActive ? { color: '#00ff88', background: 'rgba(0,255,136,0.1)' } : { color: '#6b7280', background: 'rgba(255,255,255,0.05)' }}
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
                </NeonCard>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Quest Creator Form ─────────────────────────────────────────────────────────
function CreateQuestForm({ onSave, authorId }: { onSave: (q: Quest) => void; authorId: string }) {
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [lore, setLore] = useState('')
  const [topicId, setTopicId] = useState<TopicId | ''>('')
  const [difficulty, setDifficulty] = useState<QuestDifficulty | ''>('')
  const [xpReward, setXpReward] = useState(200)
  const [estimatedMinutes, setEstimatedMinutes] = useState(10)
  const [timeLimitSeconds, setTimeLimitSeconds] = useState(600)
  const [passingScore, setPassingScore] = useState(70)
  const [questions, setQuestions] = useState<MCQQuestion[]>([])

  const addQuestion = () => {
    setQuestions(prev => [...prev, {
      id: uuidv4(),
      type: 'mcq',
      prompt: '',
      explanation: '',
      points: 25,
      multiSelect: false,
      options: [
        { id: 'a', text: '', isCorrect: false },
        { id: 'b', text: '', isCorrect: false },
        { id: 'c', text: '', isCorrect: true },
        { id: 'd', text: '', isCorrect: false },
      ],
    }])
  }

  const updateQuestion = (idx: number, update: Partial<MCQQuestion>) => {
    setQuestions(prev => prev.map((q, i) => i === idx ? { ...q, ...update } : q))
  }

  const updateOption = (qIdx: number, optId: string, text: string) => {
    setQuestions(prev => prev.map((q, i) => i === qIdx ? {
      ...q,
      options: q.options.map(o => o.id === optId ? { ...o, text } : o)
    } : q))
  }

  const setCorrect = (qIdx: number, optId: string) => {
    setQuestions(prev => prev.map((q, i) => i === qIdx ? {
      ...q,
      options: q.options.map(o => ({ ...o, isCorrect: o.id === optId }))
    } : q))
  }

  const handleSave = () => {
    if (!title || !topicId || !difficulty || questions.length === 0) return
    const quest: Quest = {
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
      personaRelevance: {
        software_engineer: 'recommended',
        sre: 'recommended',
        ops: 'optional',
        product_manager: 'optional',
      },
      prerequisites: [],
      tags: [topicId as string],
      questions: questions as Quest['questions'],
      isActive: true,
      createdAt: Date.now(),
      authorId,
    }
    onSave(quest)
  }

  const isValid = title && topicId && difficulty && questions.length > 0

  return (
    <div className="space-y-6">
      <NeonCard glowColor="magenta">
        <h3 className="font-display text-base text-fuchsia-300 mb-4">Quest Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-gray-400 font-mono block mb-1">Title *</label>
            <input value={title} onChange={e => setTitle(e.target.value)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-fuchsia-400 placeholder-gray-600"
              placeholder="Quest title..." />
          </div>
          <div>
            <label className="text-xs text-gray-400 font-mono block mb-1">Topic *</label>
            <select value={topicId} onChange={e => setTopicId(e.target.value as TopicId)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-fuchsia-400">
              <option value="">Select topic...</option>
              {TOPICS.map(t => <option key={t.id} value={t.id}>{t.icon} {t.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400 font-mono block mb-1">Difficulty *</label>
            <select value={difficulty} onChange={e => setDifficulty(e.target.value as QuestDifficulty)}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-fuchsia-400">
              <option value="">Select difficulty...</option>
              {Object.entries(DIFFICULTY_META).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400 font-mono block mb-1">XP Reward</label>
            <input type="number" value={xpReward} onChange={e => setXpReward(+e.target.value)} min={50} max={1000}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-fuchsia-400" />
          </div>
          <div>
            <label className="text-xs text-gray-400 font-mono block mb-1">Passing Score %</label>
            <input type="number" value={passingScore} onChange={e => setPassingScore(+e.target.value)} min={40} max={100}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-fuchsia-400" />
          </div>
          <div>
            <label className="text-xs text-gray-400 font-mono block mb-1">Time Limit (seconds)</label>
            <input type="number" value={timeLimitSeconds} onChange={e => setTimeLimitSeconds(+e.target.value)} min={120}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-fuchsia-400" />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs text-gray-400 font-mono block mb-1">Description</label>
            <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={2}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-fuchsia-400 placeholder-gray-600 resize-none"
              placeholder="Quest description..." />
          </div>
          <div className="md:col-span-2">
            <label className="text-xs text-gray-400 font-mono block mb-1">Lore Text (optional)</label>
            <textarea value={lore} onChange={e => setLore(e.target.value)} rows={2}
              className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-fuchsia-400 placeholder-gray-600 resize-none"
              placeholder="Immersive lore narrative..." />
          </div>
        </div>
      </NeonCard>

      {/* Questions */}
      <div className="space-y-4">
        {questions.map((q, qi) => (
          <NeonCard key={q.id} className="border-fuchsia-500/20">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-display text-sm text-fuchsia-300">Question {qi + 1} (MCQ)</h4>
              <button onClick={() => setQuestions(prev => prev.filter((_, i) => i !== qi))}
                className="text-xs text-red-400 hover:text-red-300 cursor-pointer">Remove</button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-400 font-mono block mb-1">Question Prompt *</label>
                <textarea
                  value={q.prompt}
                  onChange={e => updateQuestion(qi, { prompt: e.target.value })}
                  rows={2}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-fuchsia-400 resize-none"
                  placeholder="Question text..."
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 font-mono block mb-1">Answer Options (click radio to set correct)</label>
                <div className="space-y-2">
                  {q.options.map(opt => (
                    <div key={opt.id} className="flex items-center gap-2">
                      <button
                        onClick={() => setCorrect(qi, opt.id)}
                        className="w-5 h-5 rounded-full border-2 flex-shrink-0 cursor-pointer transition-all"
                        style={opt.isCorrect ? { borderColor: '#00ff88', background: '#00ff88' } : { borderColor: '#374151' }}
                      />
                      <input
                        value={opt.text}
                        onChange={e => updateOption(qi, opt.id, e.target.value)}
                        className="flex-1 bg-black/40 border border-white/10 rounded px-2 py-1 text-white font-mono text-xs focus:outline-none focus:border-fuchsia-400"
                        placeholder={`Option ${opt.id.toUpperCase()}...`}
                      />
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 font-mono block mb-1">Explanation</label>
                <textarea
                  value={q.explanation}
                  onChange={e => updateQuestion(qi, { explanation: e.target.value })}
                  rows={2}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-fuchsia-400 resize-none"
                  placeholder="Explanation shown after answering..."
                />
              </div>
            </div>
          </NeonCard>
        ))}

        <NeonButton onClick={addQuestion} variant="ghost" fullWidth>
          ➕ Add MCQ Question
        </NeonButton>
      </div>

      <NeonButton
        onClick={handleSave}
        disabled={!isValid}
        variant="magenta"
        size="lg"
        fullWidth
      >
        🚀 Publish Quest
      </NeonButton>
    </div>
  )
}
