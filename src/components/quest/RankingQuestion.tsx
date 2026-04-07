import { useState } from 'react'
import type { RankingQuestion as RankType } from '../../types'
import { NeonButton } from '../ui'

export default function RankingQuestion({
  question, onAnswer, disabled
}: {
  question: RankType
  onAnswer: (id: string, answer: unknown, score: number) => void
  disabled: boolean
}) {
  const [order, setOrder] = useState([...question.items])
  const [dragging, setDragging] = useState<number | null>(null)
  const [dragOver, setDragOver] = useState<number | null>(null)

  const handleDragStart = (idx: number) => {
    if (disabled) return
    setDragging(idx)
  }

  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault()
    setDragOver(idx)
  }

  const handleDrop = (idx: number) => {
    if (dragging === null || disabled) return
    const next = [...order]
    const [removed] = next.splice(dragging, 1)
    next.splice(idx, 0, removed)
    setOrder(next)
    setDragging(null)
    setDragOver(null)
  }

  const moveUp = (idx: number) => {
    if (idx === 0 || disabled) return
    const next = [...order]
    ;[next[idx - 1], next[idx]] = [next[idx], next[idx - 1]]
    setOrder(next)
  }

  const moveDown = (idx: number) => {
    if (idx === order.length - 1 || disabled) return
    const next = [...order]
    ;[next[idx], next[idx + 1]] = [next[idx + 1], next[idx]]
    setOrder(next)
  }

  const handleSubmit = () => {
    const userOrder = order.map(i => i.id)
    let score = 0
    for (let i = 0; i < userOrder.length; i++) {
      if (userOrder[i] === question.correctOrder[i]) score++
    }
    const pct = Math.round((score / question.correctOrder.length) * 100)
    onAnswer(question.id, userOrder, pct)
  }

  return (
    <div className="bg-[#111827] border border-white/10 rounded-2xl p-6">
      <div className="text-xs text-yellow-400 font-mono mb-2 uppercase tracking-wider">Ranking</div>
      <h2 className="font-display text-base text-white mb-2 leading-relaxed">{question.prompt}</h2>
      <p className="text-xs text-gray-400 font-mono mb-6">Drag to reorder or use ↑↓ arrows. #1 = highest/most important.</p>

      <div className="space-y-2 mb-6">
        {order.map((item, idx) => (
          <div
            key={item.id}
            draggable={!disabled}
            onDragStart={() => handleDragStart(idx)}
            onDragOver={e => handleDragOver(e, idx)}
            onDrop={() => handleDrop(idx)}
            onDragEnd={() => { setDragging(null); setDragOver(null) }}
            className="flex items-center gap-3 p-3 rounded-xl border transition-all duration-150 cursor-grab"
            style={{
              borderColor: dragging === idx ? 'rgba(0,255,255,0.6)' : dragOver === idx ? 'rgba(0,255,255,0.3)' : 'rgba(255,255,255,0.1)',
              background: dragging === idx ? 'rgba(0,255,255,0.1)' : dragOver === idx ? 'rgba(0,255,255,0.04)' : 'rgba(255,255,255,0.02)',
              opacity: dragging !== null && dragging !== idx ? 0.5 : 1,
            }}
          >
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-display font-bold flex-shrink-0"
              style={{
                background: `hsl(${200 - idx * 20}, 80%, 50%)20`,
                border: `1px solid hsl(${200 - idx * 20}, 80%, 50%)50`,
                color: `hsl(${200 - idx * 20}, 80%, 70%)`,
              }}
            >
              {idx + 1}
            </div>
            <span className="text-sm text-gray-200 flex-1 select-none">{item.label}</span>
            <div className="flex gap-1">
              <button
                onClick={() => moveUp(idx)}
                disabled={idx === 0 || disabled}
                className="w-7 h-7 rounded flex items-center justify-center text-gray-400 hover:text-cyan-400 disabled:opacity-20 cursor-pointer disabled:cursor-default hover:bg-white/5"
              >↑</button>
              <button
                onClick={() => moveDown(idx)}
                disabled={idx === order.length - 1 || disabled}
                className="w-7 h-7 rounded flex items-center justify-center text-gray-400 hover:text-cyan-400 disabled:opacity-20 cursor-pointer disabled:cursor-default hover:bg-white/5"
              >↓</button>
            </div>
          </div>
        ))}
      </div>

      <NeonButton onClick={handleSubmit} disabled={disabled} size="lg" fullWidth>
        Submit Order
      </NeonButton>
    </div>
  )
}
