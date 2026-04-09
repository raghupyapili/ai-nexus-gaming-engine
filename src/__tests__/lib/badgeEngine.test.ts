import { describe, it, expect, beforeEach } from 'vitest'
import { evaluateNewBadges, updateStreak } from '../../lib/badgeEngine'
import type { Badge, UserProgress } from '../../types'

// ── Fixtures ───────────────────────────────────────────────────────────────────
const makeProgress = (overrides: Partial<UserProgress> = {}): UserProgress => ({
  userId: 'test-user',
  totalXP: 0,
  level: 1,
  weeklyXP: 0,
  weeklyXPResetAt: Date.now() + 86400000,
  completedQuestIds: [],
  questAttempts: {},
  earnedBadgeIds: [],
  earnedAchievementIds: [],
  topicXP: { gen_ai: 0, agent_building: 0, mcp: 0, claude_code: 0 },
  streak: {
    currentStreak: 0,
    longestStreak: 0,
    lastActivityDate: '',
    activityDates: [],
  },
  ...overrides,
})

const makeAttempt = (score = 100, questId = 'q1') => ({
  questId,
  attemptedAt: Date.now(),
  score,
  xpEarned: 150,
  timeTakenSeconds: 120,
  passed: score >= 70,
})

const BADGES: Badge[] = [
  {
    id: 'first_quest',
    name: 'First Quest',
    description: 'Complete your first quest',
    icon: '🎯',
    rarity: 'common',
    xpBonus: 50,
    glowColor: '#00ffff',
    condition: { type: 'quests_completed', count: 1 },
  },
  {
    id: 'quests_5',
    name: 'Quest Veteran',
    description: 'Complete 5 quests',
    icon: '🏅',
    rarity: 'rare',
    xpBonus: 200,
    glowColor: '#3b82f6',
    condition: { type: 'quests_completed', count: 5 },
  },
  {
    id: 'streak_3',
    name: 'On Fire',
    description: '3-day streak',
    icon: '🔥',
    rarity: 'common',
    xpBonus: 100,
    glowColor: '#ff6a00',
    condition: { type: 'streak_days', days: 3 },
  },
  {
    id: 'xp_500',
    name: 'XP Earner',
    description: 'Earn 500 XP',
    icon: '⚡',
    rarity: 'common',
    xpBonus: 50,
    glowColor: '#ffd700',
    condition: { type: 'total_xp', xp: 500 },
  },
  {
    id: 'perfect_once',
    name: 'Perfectionist',
    description: 'Score 100% once',
    icon: '💯',
    rarity: 'common',
    xpBonus: 75,
    glowColor: '#00ff88',
    condition: { type: 'perfect_score_count', count: 1 },
  },
  {
    id: 'level_5',
    name: 'Rising Star',
    description: 'Reach level 5',
    icon: '🌟',
    rarity: 'rare',
    xpBonus: 300,
    glowColor: '#9945ff',
    condition: { type: 'level_reached', level: 5 },
  },
  {
    id: 'all_topics',
    name: 'Renaissance AI',
    description: 'Start all 4 topics',
    icon: '🌐',
    rarity: 'epic',
    xpBonus: 500,
    glowColor: '#ff6a00',
    condition: { type: 'all_topics_started' },
  },
  {
    id: 'gen_ai_complete',
    name: 'Gen AI Master',
    description: 'Complete 2 Gen AI quests',
    icon: '🧠',
    rarity: 'rare',
    xpBonus: 200,
    glowColor: '#9945ff',
    condition: { type: 'topic_quests_completed', topicId: 'gen_ai', count: 2 },
  },
]

const TOPIC_QUEST_IDS: Record<string, string[]> = {
  gen_ai: ['q_genai_01', 'q_genai_02'],
  agent_building: ['q_agent_01', 'q_agent_02'],
  mcp: ['q_mcp_01', 'q_mcp_02'],
  claude_code: ['q_cc_01', 'q_cc_02'],
}

// ── evaluateNewBadges ──────────────────────────────────────────────────────────
describe('evaluateNewBadges', () => {
  it('returns empty array when no conditions are met', () => {
    const progress = makeProgress()
    const attempt = makeAttempt(50)
    const result = evaluateNewBadges(progress, BADGES, attempt, TOPIC_QUEST_IDS)
    expect(result).toEqual([])
  })

  it('awards first_quest badge when 1 quest completed', () => {
    const progress = makeProgress({ completedQuestIds: ['q1'] })
    const attempt = makeAttempt(80, 'q1')
    const result = evaluateNewBadges(progress, BADGES, attempt, TOPIC_QUEST_IDS)
    expect(result).toContain('first_quest')
  })

  it('awards quests_5 badge when 5 quests completed', () => {
    const progress = makeProgress({
      completedQuestIds: ['q1', 'q2', 'q3', 'q4', 'q5'],
    })
    const result = evaluateNewBadges(progress, BADGES, makeAttempt(), TOPIC_QUEST_IDS)
    expect(result).toContain('quests_5')
  })

  it('does not re-award an already earned badge', () => {
    const progress = makeProgress({
      completedQuestIds: ['q1'],
      earnedBadgeIds: ['first_quest'],
    })
    const result = evaluateNewBadges(progress, BADGES, makeAttempt(), TOPIC_QUEST_IDS)
    expect(result).not.toContain('first_quest')
  })

  it('awards xp_500 badge when totalXP >= 500', () => {
    const progress = makeProgress({ totalXP: 500 })
    const result = evaluateNewBadges(progress, BADGES, makeAttempt(), TOPIC_QUEST_IDS)
    expect(result).toContain('xp_500')
  })

  it('does not award xp_500 when totalXP < 500', () => {
    const progress = makeProgress({ totalXP: 499 })
    const result = evaluateNewBadges(progress, BADGES, makeAttempt(), TOPIC_QUEST_IDS)
    expect(result).not.toContain('xp_500')
  })

  it('awards streak_3 badge when currentStreak >= 3', () => {
    const progress = makeProgress({
      streak: { currentStreak: 3, longestStreak: 3, lastActivityDate: '', activityDates: [] },
    })
    const result = evaluateNewBadges(progress, BADGES, makeAttempt(), TOPIC_QUEST_IDS)
    expect(result).toContain('streak_3')
  })

  it('awards perfect_once for a 100% score', () => {
    const progress = makeProgress({
      questAttempts: { q1: [makeAttempt(100)] },
    })
    const result = evaluateNewBadges(progress, BADGES, makeAttempt(100), TOPIC_QUEST_IDS)
    expect(result).toContain('perfect_once')
  })

  it('does not award perfect_once for < 100% score', () => {
    const progress = makeProgress({
      questAttempts: { q1: [makeAttempt(80)] },
    })
    const result = evaluateNewBadges(progress, BADGES, makeAttempt(80), TOPIC_QUEST_IDS)
    expect(result).not.toContain('perfect_once')
  })

  it('awards level_5 badge when level >= 5', () => {
    const progress = makeProgress({ level: 5 })
    const result = evaluateNewBadges(progress, BADGES, makeAttempt(), TOPIC_QUEST_IDS)
    expect(result).toContain('level_5')
  })

  it('does not award level_5 when level < 5', () => {
    const progress = makeProgress({ level: 4 })
    const result = evaluateNewBadges(progress, BADGES, makeAttempt(), TOPIC_QUEST_IDS)
    expect(result).not.toContain('level_5')
  })

  it('awards all_topics badge when all 4 topics have XP > 0', () => {
    const progress = makeProgress({
      topicXP: { gen_ai: 100, agent_building: 50, mcp: 75, claude_code: 25 },
    })
    const result = evaluateNewBadges(progress, BADGES, makeAttempt(), TOPIC_QUEST_IDS)
    expect(result).toContain('all_topics')
  })

  it('does not award all_topics when only 3 topics have XP', () => {
    const progress = makeProgress({
      topicXP: { gen_ai: 100, agent_building: 50, mcp: 75, claude_code: 0 },
    })
    const result = evaluateNewBadges(progress, BADGES, makeAttempt(), TOPIC_QUEST_IDS)
    expect(result).not.toContain('all_topics')
  })

  it('awards topic_quests_completed badge when enough topic quests done', () => {
    const progress = makeProgress({
      completedQuestIds: ['q_genai_01', 'q_genai_02'],
    })
    const result = evaluateNewBadges(progress, BADGES, makeAttempt(), TOPIC_QUEST_IDS)
    expect(result).toContain('gen_ai_complete')
  })

  it('can award multiple badges in one call', () => {
    const progress = makeProgress({
      totalXP: 600,
      level: 5,
      completedQuestIds: ['q1', 'q2', 'q3', 'q4', 'q5'],
      streak: { currentStreak: 3, longestStreak: 3, lastActivityDate: '', activityDates: [] },
    })
    const result = evaluateNewBadges(progress, BADGES, makeAttempt(), TOPIC_QUEST_IDS)
    expect(result.length).toBeGreaterThan(1)
  })

  it('returns empty array when all badges already earned', () => {
    const progress = makeProgress({
      totalXP: 9999,
      level: 10,
      completedQuestIds: ['q1', 'q2', 'q3', 'q4', 'q5', 'q_genai_01', 'q_genai_02'],
      topicXP: { gen_ai: 500, agent_building: 500, mcp: 500, claude_code: 500 },
      streak: { currentStreak: 10, longestStreak: 10, lastActivityDate: '', activityDates: [] },
      earnedBadgeIds: BADGES.map(b => b.id),
      questAttempts: { q1: [makeAttempt(100)] },
    })
    const result = evaluateNewBadges(progress, BADGES, makeAttempt(100), TOPIC_QUEST_IDS)
    expect(result).toEqual([])
  })
})

// ── updateStreak ───────────────────────────────────────────────────────────────
describe('updateStreak', () => {
  const today = new Date().toISOString().split('T')[0]
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
  const twoDaysAgo = new Date(Date.now() - 2 * 86400000).toISOString().split('T')[0]

  const makeStreak = (overrides = {}) => ({
    currentStreak: 1,
    longestStreak: 1,
    lastActivityDate: yesterday,
    activityDates: [yesterday],
    ...overrides,
  })

  it('increments streak when last activity was yesterday', () => {
    const streak = makeStreak({ lastActivityDate: yesterday, currentStreak: 3 })
    const result = updateStreak(streak)
    expect(result.currentStreak).toBe(4)
  })

  it('resets streak to 1 when last activity was 2+ days ago', () => {
    const streak = makeStreak({ lastActivityDate: twoDaysAgo, currentStreak: 5 })
    const result = updateStreak(streak)
    expect(result.currentStreak).toBe(1)
  })

  it('does not change streak when last activity was today', () => {
    const streak = makeStreak({ lastActivityDate: today, currentStreak: 7 })
    const result = updateStreak(streak)
    expect(result.currentStreak).toBe(7)
    expect(result.lastActivityDate).toBe(today)
  })

  it('starts streak at 1 for first activity ever', () => {
    const streak = makeStreak({ lastActivityDate: '', currentStreak: 0 })
    const result = updateStreak(streak)
    expect(result.currentStreak).toBe(1)
  })

  it('updates longestStreak when current exceeds it', () => {
    const streak = makeStreak({ lastActivityDate: yesterday, currentStreak: 10, longestStreak: 10 })
    const result = updateStreak(streak)
    expect(result.longestStreak).toBe(11)
  })

  it('does not decrease longestStreak on reset', () => {
    const streak = makeStreak({ lastActivityDate: twoDaysAgo, currentStreak: 5, longestStreak: 15 })
    const result = updateStreak(streak)
    expect(result.longestStreak).toBe(15)
    expect(result.currentStreak).toBe(1)
  })

  it('adds today to activityDates', () => {
    const streak = makeStreak({ lastActivityDate: yesterday })
    const result = updateStreak(streak)
    expect(result.activityDates).toContain(today)
  })

  it('does not duplicate today in activityDates', () => {
    const streak = makeStreak({ lastActivityDate: today, activityDates: [today] })
    const result = updateStreak(streak)
    const todayCount = result.activityDates.filter(d => d === today).length
    expect(todayCount).toBe(1)
  })
})
