import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useUserStore, useQuestStore, useLeaderboardStore, useUIStore } from '../store'
import { BADGES } from '../data/badges'
import { TOPICS, DIFFICULTY_META, levelFromXP } from '../lib/constants'
import { NeonButton } from '../components/ui'
import MCQQuestion from '../components/quest/MCQQuestion'
import ScenarioQuestion from '../components/quest/ScenarioQuestion'
import CodeReviewQuestion from '../components/quest/CodeReviewQuestion'
import DragDropQuestion from '../components/quest/DragDropQuestion'
import RankingQuestion from '../components/quest/RankingQuestion'
import type { Question } from '../types'
import LearningRecommendations from '../components/quest/LearningRecommendations'

export default function QuestPlayerPage() {
  const { questId } = useParams<{ questId: string }>()
  const navigate = useNavigate()
  const { profile, progress, completeQuest } = useUserStore()
  const { quests } = useQuestStore()
  const { upsertEntry } = useLeaderboardStore()
  const { triggerXP, pushBadge } = useUIStore()

  const quest = quests.find(q => q.id === questId)

  const [phase, setPhase] = useState<'intro' | 'playing' | 'result'>('intro')
  const [currentQ, setCurrentQ] = useState(0)
  const [answers, setAnswers] = useState<Record<string, unknown>>({})
  const [questionScores, setQuestionScores] = useState<Record<string, number>>({})
  const [timeLeft, setTimeLeft] = useState(0)
  const [startTime, setStartTime] = useState(0)
  const [showFeedback, setShowFeedback] = useState(false)
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null)

  // Timer
  useEffect(() => {
    if (phase !== 'playing') return
    if (timeLeft <= 0) {
      handleFinish()
      return
    }
    const t = setInterval(() => setTimeLeft(s => s - 1), 1000)
    return () => clearInterval(t)
  }, [phase, timeLeft])

  const handleStart = () => {
    setTimeLeft(quest!.timeLimitSeconds)
    setStartTime(Date.now())
    setPhase('playing')
  }

  const handleAnswer = (questionId: string, answer: unknown, score: number) => {
    const isCorrect = score >= 70
    setAnswers(prev => ({ ...prev, [questionId]: answer }))
    setQuestionScores(prev => ({ ...prev, [questionId]: score }))
    setLastCorrect(isCorrect)
    setShowFeedback(true)
    setTimeout(() => {
      setShowFeedback(false)
      if (currentQ < quest!.questions.length - 1) {
        setCurrentQ(c => c + 1)
      } else {
        handleFinish()
      }
    }, 1500)
  }

  const handleFinish = useCallback(() => {
    if (!quest || !progress || !profile) return
    const totalPoints = quest.questions.reduce((s, q) => s + q.points, 0)
    const earned = Object.values(questionScores).reduce((s, v) => s + v, 0)
    const pct = Math.round((earned / Math.max(totalPoints, 1)) * 100)
    const timeTaken = Math.round((Date.now() - startTime) / 1000)
    const passed = pct >= quest.passingScore
    const timeBonus = timeTaken < quest.timeLimitSeconds * 0.6 ? quest.bonusXP : 0
    const xpEarned = passed ? quest.xpReward + timeBonus : Math.round(quest.xpReward * 0.3)

    const attempt = {
      questId: quest.id,
      attemptedAt: Date.now(),
      score: pct,
      xpEarned,
      timeTakenSeconds: timeTaken,
      passed,
    }

    const newBadgeIds = completeQuest(attempt, quest.topicId)
    triggerXP(xpEarned)

    // Push badge notifications
    for (const bid of newBadgeIds) {
      const badge = BADGES.find(b => b.id === bid)
      if (badge) pushBadge(badge)
    }

    // Update leaderboard
    const updatedProgress = { ...progress, totalXP: progress.totalXP + xpEarned }
    const level = levelFromXP(updatedProgress.totalXP)
    upsertEntry({
      userId: profile.id,
      displayName: profile.displayName,
      persona: profile.persona,
      department: profile.department,
      avatarSeed: profile.avatarSeed,
      xp: updatedProgress.totalXP,
      level,
      rank: 0,
      delta: 0,
      completedQuestCount: (progress.completedQuestIds.length) + (progress.completedQuestIds.includes(quest.id) ? 0 : 1),
      streak: progress.streak.currentStreak,
    })

    setPhase('result')
  }, [quest, progress, profile, questionScores, startTime, completeQuest, triggerXP, pushBadge, upsertEntry])

  if (!quest) return (
    <div className="flex items-center justify-center h-screen text-gray-400 font-mono">
      Quest not found. <NeonButton onClick={() => navigate('/quests')} variant="ghost" size="sm" className="ml-3">Back</NeonButton>
    </div>
  )

  const topic = TOPICS.find(t => t.id === quest.topicId)!
  const totalScore = Object.values(questionScores).reduce((s, v) => s + v, 0)
  const totalPts = quest.questions.reduce((s, q) => s + q.points, 0)
  const pct = Math.round((totalScore / Math.max(totalPts, 1)) * 100)
  const passed = pct >= quest.passingScore
  const timeTaken = Math.round((Date.now() - startTime) / 1000)

  const mins = Math.floor(timeLeft / 60)
  const secs = timeLeft % 60
  const timeColor = timeLeft < 60 ? '#ff4466' : timeLeft < 120 ? '#ffd700' : '#00ff88'

  const currentQuestion = quest.questions[currentQ]

  return (
    <div className="min-h-screen bg-[#0a0a0f] bg-grid">
      {/* Header bar */}
      <div className="bg-[#0d1117] border-b border-white/10 px-6 py-3 flex items-center justify-between">
        <button onClick={() => navigate('/quests')} className="text-gray-400 hover:text-white font-mono text-sm cursor-pointer flex items-center gap-2">
          ← Back to Map
        </button>
        <div className="flex items-center gap-4">
          <span className="text-xs font-mono" style={{ color: topic.color }}>{topic.icon} {topic.label}</span>
          <span className="text-xs font-display font-bold" style={{ color: DIFFICULTY_META[quest.difficulty].color }}>
            {DIFFICULTY_META[quest.difficulty].label}
          </span>
        </div>
        {phase === 'playing' && (
          <div className="flex items-center gap-2 font-mono text-sm font-bold" style={{ color: timeColor }}>
            ⏱ {mins}:{secs.toString().padStart(2, '0')}
          </div>
        )}
        {phase !== 'playing' && <div className="w-24" />}
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">

          {/* ── INTRO ─────────────────────────────────────────────────────────── */}
          {phase === 'intro' && (
            <motion.div key="intro" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div
                className="rounded-2xl border p-8 text-center mb-6 relative overflow-hidden"
                style={{ background: `radial-gradient(circle at 50% 0%, ${topic.color}10, #0d1117)`, borderColor: `${topic.color}30` }}
              >
                <div className="text-6xl mb-4">{topic.icon}</div>
                <h1 className="font-display text-3xl font-bold text-white mb-2">{quest.title}</h1>
                {quest.loreText && (
                  <div className="text-gray-400 italic font-mono text-sm mb-4 max-w-md mx-auto leading-relaxed">
                    "{quest.loreText}"
                  </div>
                )}
                <p className="text-gray-300 text-sm mb-6">{quest.description}</p>
                <div className="flex items-center justify-center gap-6 text-sm font-mono text-gray-400 mb-8">
                  <span>❓ {quest.questions.length} questions</span>
                  <span>⏱ {quest.estimatedMinutes} min</span>
                  <span>🎯 Pass: {quest.passingScore}%</span>
                  <span style={{ color: DIFFICULTY_META[quest.difficulty].color }}>+{quest.xpReward} XP</span>
                </div>
                <NeonButton onClick={handleStart} size="lg">
                  Begin Quest ⚡
                </NeonButton>
              </div>

              {/* Question preview */}
              <div className="text-xs text-gray-500 font-mono text-center">
                {quest.questions.map((q, i) => (
                  <span key={q.id} className="inline-flex items-center gap-1 mr-3">
                    <span className="w-5 h-5 rounded bg-white/10 inline-flex items-center justify-center">{i+1}</span>
                    {q.type === 'mcq' ? '●' : q.type === 'scenario' ? '◈' : q.type === 'code_review' ? '⌥' : q.type === 'drag_drop' ? '⇄' : '≡'}
                  </span>
                ))}
              </div>
            </motion.div>
          )}

          {/* ── PLAYING ───────────────────────────────────────────────────────── */}
          {phase === 'playing' && (
            <motion.div key={`q-${currentQ}`} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}>
              {/* Progress */}
              <div className="flex items-center gap-3 mb-6">
                <div className="flex-1 flex gap-1">
                  {quest.questions.map((q, i) => (
                    <div
                      key={q.id}
                      className="h-1.5 flex-1 rounded-full transition-all duration-300"
                      style={{
                        background: i < currentQ
                          ? (questionScores[q.id] >= 70 ? '#00ff88' : '#ff4466')
                          : i === currentQ ? '#00ffff' : 'rgba(255,255,255,0.1)',
                        boxShadow: i === currentQ ? '0 0 8px rgba(0,255,255,0.6)' : undefined,
                      }}
                    />
                  ))}
                </div>
                <span className="text-xs font-mono text-gray-400 whitespace-nowrap">
                  {currentQ + 1}/{quest.questions.length}
                </span>
              </div>

              {/* Question */}
              <QuestionRenderer
                question={currentQuestion}
                onAnswer={handleAnswer}
                showFeedback={showFeedback}
                lastCorrect={lastCorrect}
              />
            </motion.div>
          )}

          {/* ── RESULT ────────────────────────────────────────────────────────── */}
          {phase === 'result' && (
            <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.2 }}
                  className="text-7xl mb-4"
                >
                  {passed ? '🏆' : '💪'}
                </motion.div>
                <h1 className="font-display text-3xl font-bold mb-2" style={{ color: passed ? '#00ff88' : '#ffd700' }}>
                  {passed ? 'Quest Complete!' : 'Keep Training!'}
                </h1>
                <div className="text-gray-400 font-mono text-sm">
                  {passed ? 'You passed the quest.' : `You need ${quest.passingScore}% to pass.`}
                </div>
              </div>

              {/* Score ring */}
              <div className="flex justify-center mb-8">
                <div className="relative">
                  <svg width={160} height={160} style={{ transform: 'rotate(-90deg)' }}>
                    <circle cx={80} cy={80} r={68} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={8} />
                    <circle
                      cx={80} cy={80} r={68} fill="none"
                      stroke={passed ? '#00ff88' : '#ffd700'}
                      strokeWidth={8}
                      strokeDasharray={`${(pct / 100) * 2 * Math.PI * 68} ${2 * Math.PI * 68}`}
                      strokeLinecap="round"
                      style={{ filter: `drop-shadow(0 0 10px ${passed ? '#00ff88' : '#ffd700'})`, transition: 'stroke-dasharray 1s ease' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display text-4xl font-bold text-white">{pct}%</span>
                    <span className="text-xs text-gray-400 font-mono">SCORE</span>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="bg-[#111827] border border-white/10 rounded-xl p-4 text-center">
                  <div className="text-2xl font-display font-bold text-yellow-400">
                    +{passed ? quest.xpReward + (timeTaken < quest.timeLimitSeconds * 0.6 ? quest.bonusXP : 0) : Math.round(quest.xpReward * 0.3)} XP
                  </div>
                  <div className="text-xs text-gray-400 font-mono">Earned</div>
                </div>
                <div className="bg-[#111827] border border-white/10 rounded-xl p-4 text-center">
                  <div className="text-2xl font-display font-bold text-cyan-400">
                    {Math.floor(timeTaken / 60)}:{(timeTaken % 60).toString().padStart(2,'0')}
                  </div>
                  <div className="text-xs text-gray-400 font-mono">Time Taken</div>
                </div>
                <div className="bg-[#111827] border border-white/10 rounded-xl p-4 text-center">
                  <div className="text-2xl font-display font-bold text-purple-400">
                    {Object.values(questionScores).filter(s => s >= 70).length}/{quest.questions.length}
                  </div>
                  <div className="text-xs text-gray-400 font-mono">Correct</div>
                </div>
              </div>

              {/* Per-question results */}
              <div className="space-y-2 mb-8">
                {quest.questions.map((q, i) => {
                  const score = questionScores[q.id] ?? 0
                  const ok = score >= 70
                  return (
                    <div key={q.id} className="flex items-start gap-3 p-3 rounded-lg bg-[#111827] border border-white/5">
                      <span className="text-sm mt-0.5">{ok ? '✅' : '❌'}</span>
                      <div className="flex-1">
                        <div className="text-xs text-gray-300 font-mono">{i+1}. {q.prompt.substring(0,80)}{q.prompt.length > 80 ? '…' : ''}</div>
                        <div className="text-xs text-gray-500 mt-1 leading-relaxed">{q.explanation}</div>
                      </div>
                      <span className="text-xs font-mono" style={{ color: ok ? '#00ff88' : '#ff4466' }}>{score}pts</span>
                    </div>
                  )
                })}
              </div>

              {/* Diagnostic Quest: personalised learning recommendations */}
              {quest.isDiagnostic && profile && progress && (
                <LearningRecommendations
                  score={pct}
                  questId={quest.id}
                  userId={profile.id}
                  allAttempts={(progress.questAttempts[quest.id] ?? []).map(a => ({
                    score: a.score,
                    attemptedAt: a.attemptedAt,
                  }))}
                />
              )}

              <div className="flex gap-4">
                <NeonButton onClick={() => navigate('/quests')} variant="ghost" size="lg" className="flex-1">
                  Quest Map
                </NeonButton>
                <NeonButton onClick={() => navigate('/dashboard')} size="lg" className="flex-1">
                  Dashboard ⚡
                </NeonButton>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

// Question renderer dispatcher
function QuestionRenderer({
  question, onAnswer, showFeedback, lastCorrect
}: {
  question: Question
  onAnswer: (id: string, answer: unknown, score: number) => void
  showFeedback: boolean
  lastCorrect: boolean | null
}) {
  return (
    <div className="relative">
      <AnimatePresence>
        {showFeedback && lastCorrect !== null && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute -top-4 left-0 right-0 flex justify-center z-10 pointer-events-none"
          >
            <div
              className="px-6 py-2 rounded-full font-display font-bold text-sm"
              style={lastCorrect
                ? { background: 'rgba(0,255,136,0.2)', border: '1px solid rgba(0,255,136,0.5)', color: '#00ff88' }
                : { background: 'rgba(255,68,102,0.2)', border: '1px solid rgba(255,68,102,0.5)', color: '#ff4466' }
              }
            >
              {lastCorrect ? '✓ Correct!' : '✗ Incorrect'}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {question.type === 'mcq' && <MCQQuestion question={question} onAnswer={onAnswer} disabled={showFeedback} />}
      {question.type === 'scenario' && <ScenarioQuestion question={question} onAnswer={onAnswer} disabled={showFeedback} />}
      {question.type === 'code_review' && <CodeReviewQuestion question={question} onAnswer={onAnswer} disabled={showFeedback} />}
      {question.type === 'drag_drop' && <DragDropQuestion question={question} onAnswer={onAnswer} disabled={showFeedback} />}
      {question.type === 'ranking' && <RankingQuestion question={question} onAnswer={onAnswer} disabled={showFeedback} />}
    </div>
  )
}
