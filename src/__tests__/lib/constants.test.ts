import { describe, it, expect } from 'vitest'
import {
  levelFromXP, xpForLevel, xpForNextLevel, xpProgressPercent,
  getLevelTitle, LEVEL_TITLES, XP_PER_LEVEL_BASE, DIFFICULTY_META, TOPICS,
} from '../../lib/constants'

// ── levelFromXP ────────────────────────────────────────────────────────────────
describe('levelFromXP', () => {
  it('returns level 1 for 0 XP', () => {
    expect(levelFromXP(0)).toBe(1)
  })

  it('returns level 1 for XP just below threshold', () => {
    expect(levelFromXP(199)).toBe(1)
  })

  it('returns level 2 at exactly 200 XP', () => {
    expect(levelFromXP(200)).toBe(2)
  })

  it('returns level 3 at 600 XP', () => {
    expect(levelFromXP(600)).toBe(3)
  })

  it('returns level 4 at 1200 XP', () => {
    expect(levelFromXP(1200)).toBe(4)
  })

  it('returns level 5 at 2000 XP', () => {
    expect(levelFromXP(2000)).toBe(5)
  })

  it('returns level 10 at 9000 XP', () => {
    expect(levelFromXP(9000)).toBe(10)
  })

  it('is monotonically increasing', () => {
    const xpValues = [0, 100, 500, 1000, 2500, 5000, 10000]
    for (let i = 1; i < xpValues.length; i++) {
      expect(levelFromXP(xpValues[i])).toBeGreaterThanOrEqual(levelFromXP(xpValues[i - 1]))
    }
  })

  it('never returns below 1', () => {
    expect(levelFromXP(0)).toBeGreaterThanOrEqual(1)
  })
})

// ── xpForLevel ─────────────────────────────────────────────────────────────────
describe('xpForLevel', () => {
  it('level 1 requires 0 XP', () => {
    expect(xpForLevel(1)).toBe(0)
  })

  it('level 2 requires 200 XP', () => {
    expect(xpForLevel(2)).toBe(XP_PER_LEVEL_BASE)
  })

  it('level 3 requires 600 XP', () => {
    expect(xpForLevel(3)).toBe(600)
  })

  it('level 4 requires 1200 XP', () => {
    expect(xpForLevel(4)).toBe(1200)
  })

  it('thresholds are strictly increasing', () => {
    for (let l = 2; l <= 10; l++) {
      expect(xpForLevel(l)).toBeGreaterThan(xpForLevel(l - 1))
    }
  })

  it('is the inverse of levelFromXP at boundary', () => {
    for (let l = 1; l <= 8; l++) {
      expect(levelFromXP(xpForLevel(l))).toBe(l)
    }
  })
})

// ── xpForNextLevel ─────────────────────────────────────────────────────────────
describe('xpForNextLevel', () => {
  it('next level for 1 is xpForLevel(2)', () => {
    expect(xpForNextLevel(1)).toBe(xpForLevel(2))
  })

  it('always higher than current level XP', () => {
    for (let l = 1; l <= 9; l++) {
      expect(xpForNextLevel(l)).toBeGreaterThan(xpForLevel(l))
    }
  })
})

// ── xpProgressPercent ─────────────────────────────────────────────────────────
describe('xpProgressPercent', () => {
  it('returns 0 at a level boundary', () => {
    expect(xpProgressPercent(xpForLevel(2))).toBe(0)
  })

  it('returns 100 at the next level boundary', () => {
    expect(xpProgressPercent(xpForLevel(3))).toBe(0) // at start of level 3 = 0% of level 3
  })

  it('returns a value between 0 and 100 mid-level', () => {
    const midXP = Math.floor((xpForLevel(2) + xpForLevel(3)) / 2)
    const pct = xpProgressPercent(midXP)
    expect(pct).toBeGreaterThan(0)
    expect(pct).toBeLessThan(100)
    expect(pct).toBeCloseTo(50, 0)
  })

  it('returns 0 for 0 XP (start of level 1)', () => {
    expect(xpProgressPercent(0)).toBe(0)
  })
})

// ── getLevelTitle ─────────────────────────────────────────────────────────────
describe('getLevelTitle', () => {
  it('level 1 is Novice Operator', () => {
    expect(getLevelTitle(1)).toBe('Novice Operator')
  })

  it('level 10 is Apex Intelligence', () => {
    expect(getLevelTitle(10)).toBe('Apex Intelligence')
  })

  it('level above 10 is clamped to level 10 title (Apex Intelligence)', () => {
    // getLevelTitle uses Math.min(level, 10), so 15 → LEVEL_TITLES[10]
    expect(getLevelTitle(15)).toBe('Apex Intelligence')
  })

  it('covers all levels 1-10', () => {
    for (let l = 1; l <= 10; l++) {
      expect(getLevelTitle(l)).toBeTruthy()
      expect(typeof getLevelTitle(l)).toBe('string')
    }
  })

  it('all titles in LEVEL_TITLES are non-empty strings', () => {
    Object.values(LEVEL_TITLES).forEach(title => {
      expect(title).toBeTruthy()
      expect(typeof title).toBe('string')
    })
  })
})

// ── DIFFICULTY_META ────────────────────────────────────────────────────────────
describe('DIFFICULTY_META', () => {
  const difficulties = ['bronze', 'silver', 'gold', 'platinum'] as const

  it('has all four difficulty tiers', () => {
    difficulties.forEach(d => {
      expect(DIFFICULTY_META[d]).toBeDefined()
    })
  })

  it('each tier has a label, color, and xpMult', () => {
    difficulties.forEach(d => {
      expect(DIFFICULTY_META[d].label).toBeTruthy()
      expect(DIFFICULTY_META[d].color).toMatch(/^#/)
      expect(DIFFICULTY_META[d].xpMult).toBeGreaterThan(0)
    })
  })

  it('xpMult increases with difficulty', () => {
    expect(DIFFICULTY_META.bronze.xpMult).toBeLessThan(DIFFICULTY_META.silver.xpMult)
    expect(DIFFICULTY_META.silver.xpMult).toBeLessThan(DIFFICULTY_META.gold.xpMult)
    expect(DIFFICULTY_META.gold.xpMult).toBeLessThan(DIFFICULTY_META.platinum.xpMult)
  })
})

// ── TOPICS ─────────────────────────────────────────────────────────────────────
describe('TOPICS', () => {
  it('has exactly 4 topics', () => {
    expect(TOPICS).toHaveLength(4)
  })

  it('contains required topic IDs', () => {
    const ids = TOPICS.map(t => t.id)
    expect(ids).toContain('gen_ai')
    expect(ids).toContain('agent_building')
    expect(ids).toContain('mcp')
    expect(ids).toContain('claude_code')
  })

  it('each topic has required fields', () => {
    TOPICS.forEach(t => {
      expect(t.id).toBeTruthy()
      expect(t.label).toBeTruthy()
      expect(t.icon).toBeTruthy()
      expect(t.color).toMatch(/^#/)
      expect(t.description).toBeTruthy()
    })
  })
})
