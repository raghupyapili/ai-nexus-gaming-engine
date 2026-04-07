import type { TopicMeta } from '../types'

export const XP_PER_LEVEL_BASE = 200

export const levelFromXP = (xp: number): number => {
  // Level = floor( (1 + sqrt(1 + 8*xp/XP_BASE)) / 2 )
  return Math.floor((1 + Math.sqrt(1 + (8 * xp) / XP_PER_LEVEL_BASE)) / 2)
}

export const xpForLevel = (level: number): number =>
  Math.floor((level * (level - 1) * XP_PER_LEVEL_BASE) / 2)

export const xpForNextLevel = (level: number): number => xpForLevel(level + 1)

export const xpProgressPercent = (xp: number): number => {
  const level = levelFromXP(xp)
  const current = xpForLevel(level)
  const next = xpForNextLevel(level)
  if (next === current) return 100
  return Math.round(((xp - current) / (next - current)) * 100)
}

export const TOPICS: TopicMeta[] = [
  {
    id: 'gen_ai',
    label: 'Gen AI & Prompting',
    icon: '🧠',
    color: '#9945ff',
    glowClass: 'border-neon-purple',
    description: 'Master prompt engineering, zero-shot, few-shot, chain-of-thought, and AI safety fundamentals.',
  },
  {
    id: 'agent_building',
    label: 'Agent Building',
    icon: '🤖',
    color: '#00ffff',
    glowClass: 'border-neon-cyan',
    description: 'Design autonomous AI agents, multi-agent orchestration, and tool-use patterns.',
  },
  {
    id: 'mcp',
    label: 'MCP Protocol',
    icon: '🔌',
    color: '#00ff88',
    glowClass: 'border-neon-green',
    description: 'Build and consume Model Context Protocol servers to connect AI to your tools and data.',
  },
  {
    id: 'claude_code',
    label: 'Claude Code',
    icon: '💻',
    color: '#ff6a00',
    glowClass: 'border-neon-orange',
    description: 'Use Claude Code as an agentic coding assistant — from CLAUDE.md to full project automation.',
  },
]

export const PERSONA_LABELS: Record<string, string> = {
  software_engineer: 'Software Engineer',
  sre: 'SRE',
  ops: 'Ops',
  product_manager: 'Product Manager',
}

export const PERSONA_ICONS: Record<string, string> = {
  software_engineer: '⚙️',
  sre: '🛡️',
  ops: '🔧',
  product_manager: '📋',
}

export const DIFFICULTY_META = {
  bronze: { label: 'Bronze', color: '#cd7f32', xpMult: 1 },
  silver: { label: 'Silver', color: '#c0c0c0', xpMult: 1.5 },
  gold: { label: 'Gold', color: '#ffd700', xpMult: 2 },
  platinum: { label: 'Platinum', color: '#e5e4e2', xpMult: 3 },
}

export const RARITY_META = {
  common: { label: 'Common', color: '#9ca3af' },
  rare: { label: 'Rare', color: '#3b82f6' },
  epic: { label: 'Epic', color: '#9945ff' },
  legendary: { label: 'Legendary', color: '#ffd700' },
}

export const LEVEL_TITLES: Record<number, string> = {
  1: 'Novice Operator',
  2: 'Data Apprentice',
  3: 'Prompt Initiate',
  4: 'Circuit Runner',
  5: 'Neural Tactician',
  6: 'Protocol Specialist',
  7: 'Agent Commander',
  8: 'AI Architect',
  9: 'Nexus Guardian',
  10: 'Apex Intelligence',
}

export const getLevelTitle = (level: number): string =>
  LEVEL_TITLES[Math.min(level, 10)] ?? 'Transcendent'
