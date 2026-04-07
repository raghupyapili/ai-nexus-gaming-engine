import { useState } from 'react'
import type { MCQQuestion as MCQType } from '../../types'
import { NeonButton } from '../ui'

export default function MCQQuestion({
  question, onAnswer, disabled
}: {
  question: MCQType
  onAnswer: (id: string, answer: unknown, score: number) => void
  disabled: boolean
}) {
  const [selected, setSelected] = useState<string[]>([])

  const toggle = (id: string) => {
    if (disabled) return
    if (question.multiSelect) {
      setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id])
    } else {
      setSelected([id])
    }
  }

  const handleSubmit = () => {
    const correct = question.options.filter(o => o.isCorrect).map(o => o.id)
    let score = 0
    if (question.multiSelect) {
      const correctSelected = selected.filter(s => correct.includes(s)).length
      const incorrectSelected = selected.filter(s => !correct.includes(s)).length
      score = Math.max(0, Math.round(((correctSelected - incorrectSelected) / correct.length) * 100))
    } else {
      score = selected.length === 1 && correct.includes(selected[0]) ? 100 : 0
    }
    onAnswer(question.id, selected, score)
  }

  return (
    <div className="bg-[#111827] border border-white/10 rounded-2xl p-6">
      <div className="text-xs text-cyan-400 font-mono mb-2 uppercase tracking-wider">
        {question.multiSelect ? 'Select all that apply' : 'Single choice'}
      </div>
      <h2 className="font-display text-lg text-white mb-6 leading-relaxed">{question.prompt}</h2>

      <div className="space-y-3 mb-6">
        {question.options.map(opt => {
          const sel = selected.includes(opt.id)
          return (
            <button
              key={opt.id}
              onClick={() => toggle(opt.id)}
              disabled={disabled}
              className="w-full text-left p-4 rounded-xl border transition-all duration-150 cursor-pointer group"
              style={sel
                ? { borderColor: '#00ffff', background: 'rgba(0,255,255,0.08)' }
                : { borderColor: 'rgba(255,255,255,0.1)', background: 'transparent' }
              }
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-5 h-5 rounded-full border-2 flex-shrink-0 mt-0.5 flex items-center justify-center"
                  style={sel ? { borderColor: '#00ffff', background: '#00ffff' } : { borderColor: '#374151' }}
                >
                  {sel && <span className="text-black text-xs">✓</span>}
                </div>
                <span className="text-sm text-gray-200 group-hover:text-white transition-colors">{opt.text}</span>
              </div>
            </button>
          )
        })}
      </div>

      <NeonButton
        onClick={handleSubmit}
        disabled={selected.length === 0 || disabled}
        size="lg"
        fullWidth
      >
        Submit Answer
      </NeonButton>
    </div>
  )
}
