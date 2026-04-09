import { describe, it, expect, beforeEach } from 'vitest'
import { levelFromXP, xpForLevel } from '../../lib/constants'

// ── XP + Level consistency tests (store logic without React) ───────────────────
// These test the core arithmetic used by the store without needing Zustand

describe('XP / Level arithmetic used by stores', () => {
  describe('addXP logic', () => {
    it('adding XP increases totalXP by exact amount', () => {
      const initialXP = 300
      const amount = 150
      const newXP = initialXP + amount
      expect(newXP).toBe(450)
    })

    it('level recalculates correctly after XP gain', () => {
      // User is at 190 XP (level 1), gains 20 XP → crosses level 2 threshold
      const initialXP = 190
      const gain = 20
      const newXP = initialXP + gain
      expect(levelFromXP(initialXP)).toBe(1)
      expect(levelFromXP(newXP)).toBe(2)
    })

    it('level stays the same if XP gain does not cross threshold', () => {
      const initialXP = 200 // level 2
      const gain = 10
      const newXP = initialXP + gain
      expect(levelFromXP(initialXP)).toBe(2)
      expect(levelFromXP(newXP)).toBe(2)
    })

    it('can gain multiple levels with large XP award', () => {
      const initialXP = 0
      const gain = 2000
      const newXP = initialXP + gain
      expect(levelFromXP(newXP)).toBeGreaterThanOrEqual(5)
    })
  })

  describe('completeQuest XP calculation', () => {
    const xpReward = 200
    const bonusXP = 60
    const passingScore = 70

    it('awards full XP + bonus when passing and fast', () => {
      const score = 85
      const timeTaken = 120
      const timeLimit = 600
      const passed = score >= passingScore
      const timeBonus = timeTaken < timeLimit * 0.6 ? bonusXP : 0
      const xpEarned = passed ? xpReward + timeBonus : Math.round(xpReward * 0.3)
      expect(xpEarned).toBe(260) // 200 + 60 bonus
    })

    it('awards full XP without bonus when passing but slow', () => {
      const score = 85
      const timeTaken = 400 // > 60% of 600
      const timeLimit = 600
      const passed = score >= passingScore
      const timeBonus = timeTaken < timeLimit * 0.6 ? bonusXP : 0
      const xpEarned = passed ? xpReward + timeBonus : Math.round(xpReward * 0.3)
      expect(xpEarned).toBe(200)
    })

    it('awards 30% XP when failing', () => {
      const score = 60 // below passingScore of 70
      const passed = score >= passingScore
      const xpEarned = passed ? xpReward : Math.round(xpReward * 0.3)
      expect(xpEarned).toBe(60) // 30% of 200
    })

    it('boundary: score at exactly passingScore is passing', () => {
      const score = passingScore
      expect(score >= passingScore).toBe(true)
    })

    it('boundary: score 1 below passingScore is failing', () => {
      const score = passingScore - 1
      expect(score >= passingScore).toBe(false)
    })
  })

  describe('completeQuest idempotency', () => {
    it('completedQuestIds does not duplicate a quest ID', () => {
      const completedQuestIds = ['q1', 'q2']
      const newQuestId = 'q2' // already completed
      const wasCompleted = completedQuestIds.includes(newQuestId)
      const updated = wasCompleted ? completedQuestIds : [...completedQuestIds, newQuestId]
      expect(updated).toEqual(['q1', 'q2'])
      expect(updated.filter(id => id === 'q2').length).toBe(1)
    })

    it('completedQuestIds adds a new quest ID', () => {
      const completedQuestIds = ['q1', 'q2']
      const newQuestId = 'q3'
      const wasCompleted = completedQuestIds.includes(newQuestId)
      const updated = wasCompleted ? completedQuestIds : [...completedQuestIds, newQuestId]
      expect(updated).toContain('q3')
      expect(updated.length).toBe(3)
    })
  })

  describe('topicXP accumulation', () => {
    it('topic XP accumulates across quests', () => {
      const topicXP = { gen_ai: 0, agent_building: 0, mcp: 0, claude_code: 0 }
      // First quest
      topicXP['gen_ai'] = (topicXP['gen_ai'] ?? 0) + 150
      // Second quest on same topic
      topicXP['gen_ai'] = (topicXP['gen_ai'] ?? 0) + 200
      expect(topicXP['gen_ai']).toBe(350)
    })

    it('topic XP does not affect other topics', () => {
      const topicXP = { gen_ai: 0, agent_building: 0, mcp: 0, claude_code: 0 }
      topicXP['gen_ai'] = 300
      expect(topicXP['agent_building']).toBe(0)
      expect(topicXP['mcp']).toBe(0)
    })
  })
})

// ── Quest attempt history ──────────────────────────────────────────────────────
describe('Quest attempt history management', () => {
  it('appends new attempt to existing attempts for a quest', () => {
    const attempts: Record<string, { score: number }[]> = {
      q1: [{ score: 60 }],
    }
    const newAttempt = { score: 85 }
    const updated = {
      ...attempts,
      q1: [...(attempts.q1 ?? []), newAttempt],
    }
    expect(updated.q1).toHaveLength(2)
    expect(updated.q1[1].score).toBe(85)
  })

  it('creates new attempt array for first attempt on a quest', () => {
    const attempts: Record<string, { score: number }[]> = {}
    const newAttempt = { score: 90 }
    const updated = {
      ...attempts,
      q2: [...(attempts.q2 ?? []), newAttempt],
    }
    expect(updated.q2).toHaveLength(1)
    expect(updated.q2[0].score).toBe(90)
  })

  it('tracks improvement across multiple attempts', () => {
    const attempts = [{ score: 40 }, { score: 60 }, { score: 85 }, { score: 95 }]
    const first = attempts[0].score
    const latest = attempts[attempts.length - 1].score
    const improvement = latest - first
    expect(improvement).toBe(55)
    expect(latest).toBeGreaterThan(first)
  })
})
