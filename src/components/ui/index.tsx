import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: Parameters<typeof clsx>) {
  return twMerge(clsx(...inputs))
}

// ─── NeonCard ─────────────────────────────────────────────────────────────────
interface NeonCardProps {
  children: React.ReactNode
  className?: string
  glowColor?: 'cyan' | 'magenta' | 'green' | 'purple' | 'orange' | 'none'
  onClick?: () => void
  hover?: boolean
}

export function NeonCard({ children, className, glowColor = 'cyan', onClick, hover = false }: NeonCardProps) {
  const glowMap = {
    cyan: 'border-neon-cyan',
    magenta: 'border-neon-magenta',
    green: 'border-neon-green',
    purple: 'border-neon-purple',
    orange: 'border-neon-orange',
    none: 'border-white/10',
  }
  return (
    <div
      className={cn(
        'bg-[#111827] border rounded-xl p-4',
        glowMap[glowColor],
        hover && 'cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:shadow-lg',
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

// ─── NeonButton ───────────────────────────────────────────────────────────────
interface NeonButtonProps {
  children: React.ReactNode
  onClick?: React.MouseEventHandler<HTMLButtonElement>
  variant?: 'cyan' | 'magenta' | 'green' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  className?: string
  type?: 'button' | 'submit' | 'reset'
  fullWidth?: boolean
}

export function NeonButton({
  children, onClick, variant = 'cyan', size = 'md',
  disabled, className, type = 'button', fullWidth
}: NeonButtonProps) {
  const variants = {
    cyan: 'bg-cyan-500/10 border-cyan-400/60 text-cyan-300 hover:bg-cyan-500/20 hover:border-cyan-400',
    magenta: 'bg-fuchsia-500/10 border-fuchsia-400/60 text-fuchsia-300 hover:bg-fuchsia-500/20',
    green: 'bg-emerald-500/10 border-emerald-400/60 text-emerald-300 hover:bg-emerald-500/20',
    ghost: 'bg-white/5 border-white/20 text-gray-300 hover:bg-white/10 hover:border-white/40',
    danger: 'bg-red-500/10 border-red-400/60 text-red-300 hover:bg-red-500/20',
  }
  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  }
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'font-display border rounded-lg font-medium transition-all duration-200 cursor-pointer',
        'disabled:opacity-40 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        className
      )}
    >
      {children}
    </button>
  )
}

// ─── XPBar ────────────────────────────────────────────────────────────────────
interface XPBarProps {
  current: number
  max: number
  showLabel?: boolean
  height?: number
}

export function XPBar({ current, max, showLabel = true, height = 6 }: XPBarProps) {
  const pct = Math.min(100, Math.round((current / max) * 100))
  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between text-xs text-gray-400 mb-1 font-mono">
          <span>{current.toLocaleString()} XP</span>
          <span>{max.toLocaleString()} XP</span>
        </div>
      )}
      <div
        className="w-full bg-white/10 rounded-full overflow-hidden"
        style={{ height }}
      >
        <div
          className="xp-bar-fill h-full rounded-full"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

// ─── Badge Chip ───────────────────────────────────────────────────────────────
interface BadgeChipProps {
  icon: string
  name: string
  rarity: string
  glowColor: string
  size?: 'sm' | 'md'
}

const RARITY_COLORS: Record<string, string> = {
  common: '#9ca3af',
  rare: '#3b82f6',
  epic: '#9945ff',
  legendary: '#ffd700',
}

export function BadgeChip({ icon, name, rarity, glowColor, size = 'md' }: BadgeChipProps) {
  const rarityColor = RARITY_COLORS[rarity] ?? '#9ca3af'
  return (
    <div
      className={cn(
        'flex items-center gap-2 rounded-lg border bg-black/30 font-mono',
        size === 'sm' ? 'px-2 py-1 text-xs' : 'px-3 py-1.5 text-sm'
      )}
      style={{ borderColor: `${glowColor}40`, boxShadow: `0 0 8px ${glowColor}20` }}
    >
      <span>{icon}</span>
      <span style={{ color: rarityColor }}>{name}</span>
    </div>
  )
}

// ─── TopicPill ────────────────────────────────────────────────────────────────
interface TopicPillProps {
  icon: string
  label: string
  color: string
  active?: boolean
  onClick?: () => void
}

export function TopicPill({ icon, label, color, active, onClick }: TopicPillProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-sm font-mono transition-all cursor-pointer',
        active ? 'text-white' : 'text-gray-400 hover:text-gray-200'
      )}
      style={active
        ? { borderColor: color, backgroundColor: `${color}20`, color }
        : { borderColor: 'rgba(255,255,255,0.1)' }
      }
    >
      <span>{icon}</span>
      <span>{label}</span>
    </button>
  )
}

// ─── DifficultyBadge ──────────────────────────────────────────────────────────
export function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const meta: Record<string, { label: string; color: string; bg: string }> = {
    bronze: { label: 'Bronze', color: '#cd7f32', bg: 'rgba(205,127,50,0.15)' },
    silver: { label: 'Silver', color: '#c0c0c0', bg: 'rgba(192,192,192,0.15)' },
    gold: { label: 'Gold', color: '#ffd700', bg: 'rgba(255,215,0,0.15)' },
    platinum: { label: 'Platinum', color: '#e5e4e2', bg: 'rgba(229,228,226,0.15)' },
  }
  const m = meta[difficulty] ?? meta.bronze
  return (
    <span
      className="text-xs px-2 py-0.5 rounded-full font-mono font-medium"
      style={{ color: m.color, backgroundColor: m.bg, border: `1px solid ${m.color}40` }}
    >
      {m.label}
    </span>
  )
}

// ─── LevelRing ────────────────────────────────────────────────────────────────
interface LevelRingProps {
  level: number
  progress: number
  size?: number
}

export function LevelRing({ level, progress, size = 80 }: LevelRingProps) {
  const r = size / 2 - 8
  const circ = 2 * Math.PI * r
  const dash = (progress / 100) * circ
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="absolute" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(0,255,255,0.1)" strokeWidth="4" />
        <circle
          cx={size/2} cy={size/2} r={r} fill="none"
          stroke="#00ffff" strokeWidth="4"
          strokeDasharray={`${dash} ${circ - dash}`}
          strokeLinecap="round"
          style={{ filter: 'drop-shadow(0 0 6px #00ffff)' }}
        />
      </svg>
      <span className="relative text-white font-display font-bold" style={{ fontSize: size * 0.28 }}>
        {level}
      </span>
    </div>
  )
}

// ─── Avatar ───────────────────────────────────────────────────────────────────
const AVATAR_COLORS = ['#00ffff', '#ff00ff', '#00ff88', '#9945ff', '#ff6a00', '#ffd700', '#ff4466']
const AVATAR_EMOJIS = ['🤖', '👾', '⚡', '🧠', '🛡️', '💻', '🌐', '🔌', '🎯', '⚙️']

export function Avatar({ seed, size = 40, showRing = false }: { seed: string; size?: number; showRing?: boolean }) {
  const idx = seed.charCodeAt(0) % AVATAR_COLORS.length
  const emojiIdx = (seed.charCodeAt(0) + seed.charCodeAt(1 % seed.length)) % AVATAR_EMOJIS.length
  const color = AVATAR_COLORS[idx]
  const emoji = AVATAR_EMOJIS[emojiIdx]
  return (
    <div
      className="rounded-full flex items-center justify-center flex-shrink-0 font-bold"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle, ${color}30, #0d1117)`,
        border: `2px solid ${color}60`,
        fontSize: size * 0.45,
        boxShadow: showRing ? `0 0 12px ${color}60` : undefined,
      }}
    >
      {emoji}
    </div>
  )
}

// ─── StatCard ─────────────────────────────────────────────────────────────────
export function StatCard({ icon, label, value, color }: { icon: string; label: string; value: string | number; color: string }) {
  return (
    <div
      className="bg-[#111827] rounded-xl p-4 border flex items-center gap-3"
      style={{ borderColor: `${color}30` }}
    >
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0"
        style={{ background: `${color}15`, border: `1px solid ${color}40` }}
      >
        {icon}
      </div>
      <div>
        <div className="text-xs text-gray-400 font-mono">{label}</div>
        <div className="text-lg font-display font-bold" style={{ color }}>{value}</div>
      </div>
    </div>
  )
}

// ─── Modal ────────────────────────────────────────────────────────────────────
export function Modal({ children, onClose, title }: { children: React.ReactNode; onClose: () => void; title?: string }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#0d1117] border border-cyan-400/30 rounded-2xl p-6 w-full max-w-lg shadow-2xl animate-badge-reveal">
        {title && (
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg text-cyan-300">{title}</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-white text-xl cursor-pointer">×</button>
          </div>
        )}
        {children}
      </div>
    </div>
  )
}
