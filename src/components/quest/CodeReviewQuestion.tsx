import { useState } from 'react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import type { CodeReviewQuestion as CRType } from '../../types'
import { NeonButton } from '../ui'

export default function CodeReviewQuestion({
  question, onAnswer, disabled
}: {
  question: CRType
  onAnswer: (id: string, answer: unknown, score: number) => void
  disabled: boolean
}) {
  const [selected, setSelected] = useState<string[]>([])

  const toggle = (id: string) => {
    if (disabled) return
    setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id])
  }

  const handleSubmit = () => {
    const correct = new Set(question.correctIssueIds)
    const correctFound = selected.filter(s => correct.has(s)).length
    const falsePositives = selected.filter(s => !correct.has(s)).length
    const score = Math.max(0, Math.round(((correctFound - falsePositives) / correct.size) * 100))
    onAnswer(question.id, selected, score)
  }

  const SEVERITY_COLOR = { critical: '#ff4466', warning: '#ffd700', info: '#00aaff' }
  const SEVERITY_LABEL = { critical: '🔴 Critical', warning: '🟡 Warning', info: '🔵 Info' }

  return (
    <div className="bg-[#111827] border border-white/10 rounded-2xl p-6">
      <div className="text-xs text-orange-400 font-mono mb-2 uppercase tracking-wider">Code Review</div>
      <h2 className="font-display text-base text-white mb-4 leading-relaxed">{question.prompt}</h2>

      {/* Code snippet */}
      <div className="rounded-xl overflow-hidden mb-6 border border-white/10">
        <div className="bg-black/60 px-4 py-2 flex items-center gap-2 border-b border-white/10">
          <div className="w-3 h-3 rounded-full bg-red-500/60" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
          <div className="w-3 h-3 rounded-full bg-green-500/60" />
          <span className="text-xs text-gray-500 font-mono ml-2">{question.language}</span>
        </div>
        <SyntaxHighlighter
          language={question.language}
          style={vscDarkPlus}
          showLineNumbers
          customStyle={{ margin: 0, fontSize: '0.8rem', background: '#0d0d0d' }}
          wrapLines
          lineProps={(lineNumber) => {
            const hasIssue = question.issues.some(i => i.lineNumbers.includes(lineNumber))
            return hasIssue
              ? { style: { background: 'rgba(255,68,102,0.08)', display: 'block' } }
              : {}
          }}
        >
          {question.codeSnippet}
        </SyntaxHighlighter>
      </div>

      {/* Issue checklist */}
      <div className="text-xs text-gray-400 font-mono mb-3">Select ALL issues you identify:</div>
      <div className="space-y-2 mb-6">
        {question.issues.map(issue => {
          const sel = selected.includes(issue.id)
          const color = SEVERITY_COLOR[issue.severity]
          return (
            <button
              key={issue.id}
              onClick={() => toggle(issue.id)}
              disabled={disabled}
              className="w-full text-left p-3 rounded-xl border transition-all duration-150 cursor-pointer"
              style={sel
                ? { borderColor: color, background: `${color}10` }
                : { borderColor: 'rgba(255,255,255,0.1)' }
              }
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-5 h-5 rounded border-2 flex-shrink-0 mt-0.5 flex items-center justify-center"
                  style={sel ? { borderColor: color, background: color } : { borderColor: '#374151' }}
                >
                  {sel && <span className="text-black text-xs font-bold">✓</span>}
                </div>
                <div>
                  <span className="text-xs font-mono" style={{ color }}>{SEVERITY_LABEL[issue.severity]}</span>
                  <span className="text-xs text-gray-400 font-mono ml-2">Line {issue.lineNumbers.join(', ')}</span>
                  <div className="text-sm text-gray-200 mt-0.5">{issue.description}</div>
                </div>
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
        Submit Review
      </NeonButton>
    </div>
  )
}
