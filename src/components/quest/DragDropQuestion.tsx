import { useState } from 'react'
import type { DragDropQuestion as DDType } from '../../types'
import { NeonButton } from '../ui'

export default function DragDropQuestion({
  question, onAnswer, disabled
}: {
  question: DDType
  onAnswer: (id: string, answer: unknown, score: number) => void
  disabled: boolean
}) {
  const [slots, setSlots] = useState<Record<string, string>>({}) // targetId → itemId
  const [dragging, setDragging] = useState<string | null>(null)

  const assigned = new Set(Object.values(slots))
  const unassigned = question.items.filter(i => !assigned.has(i.id))

  const handleDrop = (targetId: string) => {
    if (!dragging || disabled) return
    setSlots(prev => {
      const next = { ...prev }
      // Remove dragging item from any existing slot
      for (const [t, item] of Object.entries(next)) {
        if (item === dragging) delete next[t]
      }
      next[targetId] = dragging
      return next
    })
    setDragging(null)
  }

  const handleRemove = (targetId: string) => {
    setSlots(prev => {
      const next = { ...prev }
      delete next[targetId]
      return next
    })
  }

  const handleSubmit = () => {
    let correct = 0
    for (const target of question.targets) {
      if (slots[target.id] === target.acceptsItemId) correct++
    }
    const score = Math.round((correct / question.targets.length) * 100)
    onAnswer(question.id, slots, score)
  }

  const allFilled = question.targets.every(t => slots[t.id])

  return (
    <div className="bg-[#111827] border border-white/10 rounded-2xl p-6">
      <div className="text-xs text-green-400 font-mono mb-2 uppercase tracking-wider">Drag & Drop</div>
      <h2 className="font-display text-base text-white mb-6 leading-relaxed">{question.prompt}</h2>

      {/* Draggable items */}
      <div className="mb-6">
        <div className="text-xs text-gray-400 font-mono mb-3">Available items:</div>
        <div className="flex flex-wrap gap-2 min-h-10">
          {unassigned.map(item => (
            <div
              key={item.id}
              draggable={!disabled}
              onDragStart={() => setDragging(item.id)}
              onDragEnd={() => setDragging(null)}
              className="px-3 py-2 rounded-lg border text-sm font-mono cursor-grab active:cursor-grabbing select-none transition-all"
              style={{
                borderColor: dragging === item.id ? '#00ffff' : 'rgba(0,255,255,0.3)',
                background: dragging === item.id ? 'rgba(0,255,255,0.15)' : 'rgba(0,255,255,0.05)',
                color: '#00ffff',
                opacity: dragging && dragging !== item.id ? 0.5 : 1,
              }}
            >
              {item.label}
            </div>
          ))}
          {unassigned.length === 0 && (
            <span className="text-xs text-gray-500 font-mono">All items placed</span>
          )}
        </div>
      </div>

      {/* Drop targets */}
      <div className="space-y-2 mb-6">
        <div className="text-xs text-gray-400 font-mono mb-3">Match to definitions:</div>
        {question.targets.map(target => {
          const placed = slots[target.id] ? question.items.find(i => i.id === slots[target.id]) : null
          return (
            <div
              key={target.id}
              className="flex items-center gap-3 p-3 rounded-xl border transition-all duration-150"
              onDragOver={e => e.preventDefault()}
              onDrop={() => handleDrop(target.id)}
              style={placed
                ? { borderColor: 'rgba(0,255,136,0.4)', background: 'rgba(0,255,136,0.06)' }
                : dragging ? { borderColor: 'rgba(0,255,255,0.5)', borderStyle: 'dashed', background: 'rgba(0,255,255,0.04)' }
                : { borderColor: 'rgba(255,255,255,0.1)' }
              }
            >
              {/* Drop zone */}
              <div
                className="flex-shrink-0 min-w-28 px-3 py-1.5 rounded-lg border text-xs font-mono text-center"
                style={placed
                  ? { borderColor: 'rgba(0,255,136,0.5)', background: 'rgba(0,255,136,0.1)', color: '#00ff88' }
                  : { borderColor: 'rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.02)', color: '#4b5563' }
                }
              >
                {placed ? (
                  <span className="flex items-center gap-1">
                    {placed.label}
                    <button
                      onClick={() => handleRemove(target.id)}
                      className="ml-1 text-gray-500 hover:text-red-400 cursor-pointer"
                    >×</button>
                  </span>
                ) : (
                  <span>Drop here</span>
                )}
              </div>
              <span className="text-sm text-gray-300">→ {target.label}</span>
            </div>
          )
        })}
      </div>

      <NeonButton
        onClick={handleSubmit}
        disabled={!allFilled || disabled}
        size="lg"
        fullWidth
      >
        Submit Matches
      </NeonButton>
    </div>
  )
}
