import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { v4 as uuidv4 } from 'uuid'
import type { Persona, SkillLevel, Department } from '../types'
import { useUserStore } from '../store'
import { NeonButton } from '../components/ui'

const PERSONAS: { id: Persona; label: string; icon: string; desc: string; color: string }[] = [
  { id: 'software_engineer', label: 'Software Engineer', icon: '⚙️', desc: 'Build, code, and ship. You want the technical depth.', color: '#00ffff' },
  { id: 'sre', label: 'SRE', icon: '🛡️', desc: 'Reliability, observability, and AI-assisted operations.', color: '#00ff88' },
  { id: 'ops', label: 'Ops', icon: '🔧', desc: 'Automate workflows and integrate AI into operations.', color: '#ff6a00' },
  { id: 'product_manager', label: 'Product Manager', icon: '📋', desc: 'Leverage AI for product strategy, specs, and decisions.', color: '#9945ff' },
]

const LEVELS: { id: SkillLevel; label: string; icon: string; desc: string }[] = [
  { id: 'novice', label: 'Novice', icon: '🌱', desc: 'I\'ve heard of LLMs but haven\'t built with them yet.' },
  { id: 'practitioner', label: 'Practitioner', icon: '⚡', desc: 'I\'ve used AI tools and written a few prompts.' },
  { id: 'expert', label: 'Expert', icon: '🏆', desc: 'I\'ve built AI-powered features or agents in production.' },
]

const DEPARTMENTS: { id: Department; label: string }[] = [
  { id: 'engineering', label: 'Engineering' },
  { id: 'platform', label: 'Platform / Infrastructure' },
  { id: 'operations', label: 'Operations' },
  { id: 'product', label: 'Product' },
]

export default function OnboardingPage() {
  const navigate = useNavigate()
  const { setProfile } = useUserStore()
  const [step, setStep] = useState(0)
  const [name, setName] = useState('')
  const [persona, setPersona] = useState<Persona | null>(null)
  const [level, setLevel] = useState<SkillLevel | null>(null)
  const [dept, setDept] = useState<Department | null>(null)

  const handleFinish = () => {
    if (!persona || !level || !dept || !name.trim()) return
    setProfile({
      id: uuidv4(),
      displayName: name.trim(),
      persona,
      department: dept,
      skillLevel: level,
      avatarSeed: name.trim().toLowerCase(),
      createdAt: Date.now(),
      isAdmin: false,
    })
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] bg-grid flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="text-5xl mb-4">👾</div>
          <h1 className="font-display text-3xl font-bold text-neon-cyan mb-2">AI NEXUS</h1>
          <p className="text-gray-400 font-mono text-sm">Your AI Awareness Gaming Engine</p>
          {/* Step dots */}
          <div className="flex items-center justify-center gap-2 mt-6">
            {[0,1,2,3].map(i => (
              <div
                key={i}
                className="w-2 h-2 rounded-full transition-all duration-300"
                style={{ background: i === step ? '#00ffff' : i < step ? '#00ff88' : '#374151' }}
              />
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {/* Step 0: Name */}
          {step === 0 && (
            <motion.div key="s0" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}>
              <div className="bg-[#111827] border border-cyan-400/20 rounded-2xl p-8">
                <h2 className="font-display text-xl text-white mb-2">What should we call you, Operator?</h2>
                <p className="text-gray-400 text-sm mb-6 font-mono">This name will appear on the leaderboard.</p>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Enter your display name..."
                  className="w-full bg-black/40 border border-cyan-400/30 rounded-lg px-4 py-3 text-white font-mono text-sm focus:outline-none focus:border-cyan-400 placeholder-gray-600 mb-6"
                  onKeyDown={e => e.key === 'Enter' && name.trim() && setStep(1)}
                  autoFocus
                />
                <NeonButton onClick={() => setStep(1)} disabled={!name.trim()} size="lg" fullWidth>
                  Initialize →
                </NeonButton>
              </div>
            </motion.div>
          )}

          {/* Step 1: Persona */}
          {step === 1 && (
            <motion.div key="s1" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}>
              <div className="bg-[#111827] border border-cyan-400/20 rounded-2xl p-8">
                <h2 className="font-display text-xl text-white mb-2">Choose your Operator class</h2>
                <p className="text-gray-400 text-sm mb-6 font-mono">This tailors quest recommendations to your role.</p>
                <div className="grid grid-cols-2 gap-3 mb-6">
                  {PERSONAS.map(p => (
                    <button
                      key={p.id}
                      onClick={() => setPersona(p.id)}
                      className="p-4 rounded-xl border text-left transition-all duration-200 cursor-pointer"
                      style={persona === p.id
                        ? { borderColor: p.color, background: `${p.color}15`, boxShadow: `0 0 20px ${p.color}30` }
                        : { borderColor: 'rgba(255,255,255,0.1)', background: 'transparent' }
                      }
                    >
                      <div className="text-2xl mb-2">{p.icon}</div>
                      <div className="font-display text-sm font-bold" style={{ color: persona === p.id ? p.color : '#e8e8f0' }}>
                        {p.label}
                      </div>
                      <div className="text-xs text-gray-400 font-mono mt-1">{p.desc}</div>
                    </button>
                  ))}
                </div>
                <div className="flex gap-3">
                  <NeonButton onClick={() => setStep(0)} variant="ghost" size="lg" className="flex-1">← Back</NeonButton>
                  <NeonButton onClick={() => setStep(2)} disabled={!persona} size="lg" className="flex-1">Continue →</NeonButton>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 2: Skill Level */}
          {step === 2 && (
            <motion.div key="s2" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}>
              <div className="bg-[#111827] border border-cyan-400/20 rounded-2xl p-8">
                <h2 className="font-display text-xl text-white mb-2">What's your current AI level?</h2>
                <p className="text-gray-400 text-sm mb-6 font-mono">Be honest — we'll start you at the right difficulty.</p>
                <div className="space-y-3 mb-6">
                  {LEVELS.map(l => (
                    <button
                      key={l.id}
                      onClick={() => setLevel(l.id)}
                      className="w-full p-4 rounded-xl border text-left transition-all duration-200 flex items-center gap-4 cursor-pointer"
                      style={level === l.id
                        ? { borderColor: '#00ffff', background: 'rgba(0,255,255,0.08)' }
                        : { borderColor: 'rgba(255,255,255,0.1)' }
                      }
                    >
                      <span className="text-3xl">{l.icon}</span>
                      <div>
                        <div className="font-display font-bold" style={{ color: level === l.id ? '#00ffff' : '#e8e8f0' }}>
                          {l.label}
                        </div>
                        <div className="text-xs text-gray-400 font-mono">{l.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="flex gap-3">
                  <NeonButton onClick={() => setStep(1)} variant="ghost" size="lg" className="flex-1">← Back</NeonButton>
                  <NeonButton onClick={() => setStep(3)} disabled={!level} size="lg" className="flex-1">Continue →</NeonButton>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 3: Department + Finish */}
          {step === 3 && (
            <motion.div key="s3" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}>
              <div className="bg-[#111827] border border-cyan-400/20 rounded-2xl p-8">
                <h2 className="font-display text-xl text-white mb-2">Which department are you in?</h2>
                <p className="text-gray-400 text-sm mb-6 font-mono">For department leaderboard rankings.</p>
                <div className="grid grid-cols-2 gap-3 mb-6">
                  {DEPARTMENTS.map(d => (
                    <button
                      key={d.id}
                      onClick={() => setDept(d.id)}
                      className="p-3 rounded-xl border text-sm font-mono transition-all cursor-pointer"
                      style={dept === d.id
                        ? { borderColor: '#9945ff', background: 'rgba(153,69,255,0.15)', color: '#c084fc' }
                        : { borderColor: 'rgba(255,255,255,0.1)', color: '#9ca3af' }
                      }
                    >
                      {d.label}
                    </button>
                  ))}
                </div>

                {/* Summary */}
                {dept && (
                  <div className="bg-black/30 rounded-xl p-4 mb-6 border border-cyan-400/10">
                    <div className="text-xs text-gray-400 font-mono mb-2">OPERATOR PROFILE</div>
                    <div className="text-white font-display text-lg">{name}</div>
                    <div className="text-xs text-gray-400 font-mono mt-1">
                      {PERSONAS.find(p => p.id === persona)?.label} · {LEVELS.find(l => l.id === level)?.label} · {DEPARTMENTS.find(d => d.id === dept)?.label}
                    </div>
                  </div>
                )}

                <div className="flex gap-3">
                  <NeonButton onClick={() => setStep(2)} variant="ghost" size="lg" className="flex-1">← Back</NeonButton>
                  <NeonButton onClick={handleFinish} disabled={!dept} variant="green" size="lg" className="flex-1">
                    Enter the Nexus 🚀
                  </NeonButton>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
