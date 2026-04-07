import { useState } from 'react'
import type { ScenarioQuestion as ScenarioType } from '../../types'
import { NeonButton } from '../ui'

export default function ScenarioQuestion({
  question, onAnswer, disabled
}: {
  question: ScenarioType
  onAnswer: (id: string, answer: unknown, score: number) => void
  disabled: boolean
}) {
  const [selected, setSelected] = useState<string | null>(null)
  const [revealed, setRevealed] = useState(false)

  const handleSelect = (id: string) => {
    if (disabled || revealed) return
    const opt = question.options.find(o => o.id === id)!
    setSelected(id)
    setRevealed(true)
    const score = opt.isCorrect ? 100 : 0
    setTimeout(() => onAnswer(question.id, id, score), 1200)
  }

  return (
    <div className="bg-[#111827] border border-white/10 rounded-2xl p-6">
      <div className="text-xs text-purple-400 font-mono mb-2 uppercase tracking-wider">Scenario</div>

      {/* Scenario context */}
      <div className="bg-black/40 border border-white/10 rounded-xl p-4 mb-4 text-sm text-gray-300 font-mono leading-relaxed">
        📋 {question.scenario}
      </div>

      <h2 className="font-display text-base text-white mb-6 leading-relaxed">{question.prompt}</h2>

      <div className="space-y-3">
        {question.options.map(opt => {
          const isSel = selected === opt.id
          const isCorrect = opt.isCorrect
          let borderColor = 'rgba(255,255,255,0.1)'
          let bg = 'transparent'

          if (revealed && isSel) {
            borderColor = isCorrect ? '#00ff88' : '#ff4466'
            bg = isCorrect ? 'rgba(0,255,136,0.08)' : 'rgba(255,68,102,0.08)'
          } else if (revealed && isCorrect) {
            borderColor = 'rgba(0,255,136,0.4)'
            bg = 'rgba(0,255,136,0.04)'
          }

          return (
            <div key={opt.id}>
              <button
                onClick={() => handleSelect(opt.id)}
                disabled={disabled || revealed}
                className="w-full text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer"
                style={{ borderColor, background: bg }}
              >
                <span className="text-sm text-gray-200">{opt.text}</span>
              </button>
              {/* Consequence reveal */}
              {revealed && isSel && (
                <div
                  className="mt-1 px-4 py-2 rounded-lg text-xs font-mono"
                  style={{ color: isCorrect ? '#86efac' : '#fca5a5', background: isCorrect ? 'rgba(0,255,136,0.05)' : 'rgba(255,68,102,0.05)' }}
                >
                  → {opt.consequence}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
