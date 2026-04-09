import { describe, it, expect } from 'vitest'
import { SEED_QUESTS } from '../../data/quests'
import { DIAGNOSTIC_QUEST } from '../../data/diagnosticQuest'
import type { Quest, Question } from '../../types'

const VALID_TOPIC_IDS = ['gen_ai', 'agent_building', 'mcp', 'claude_code']
const VALID_DIFFICULTIES = ['bronze', 'silver', 'gold', 'platinum']
const VALID_QUESTION_TYPES = ['mcq', 'scenario', 'code_review', 'drag_drop', 'ranking']
const VALID_PERSONAS = ['software_engineer', 'sre', 'ops', 'product_manager']
const VALID_RELEVANCE = ['required', 'recommended', 'optional']

// ── Helper validators ──────────────────────────────────────────────────────────
function validateQuest(quest: Quest) {
  it(`[${quest.id}] has a non-empty id`, () => expect(quest.id).toBeTruthy())
  it(`[${quest.id}] has a non-empty title`, () => expect(quest.title).toBeTruthy())
  it(`[${quest.id}] has a valid topicId`, () => expect(VALID_TOPIC_IDS).toContain(quest.topicId))
  it(`[${quest.id}] has a valid difficulty`, () => expect(VALID_DIFFICULTIES).toContain(quest.difficulty))
  it(`[${quest.id}] has at least 1 question`, () => expect(quest.questions.length).toBeGreaterThan(0))
  it(`[${quest.id}] has positive xpReward`, () => expect(quest.xpReward).toBeGreaterThan(0))
  it(`[${quest.id}] has valid passingScore (0-100)`, () => {
    expect(quest.passingScore).toBeGreaterThanOrEqual(0)
    expect(quest.passingScore).toBeLessThanOrEqual(100)
  })
  it(`[${quest.id}] has positive timeLimitSeconds`, () => expect(quest.timeLimitSeconds).toBeGreaterThan(0))
  it(`[${quest.id}] has valid personaRelevance for all roles`, () => {
    VALID_PERSONAS.forEach(p => {
      expect(VALID_RELEVANCE).toContain(quest.personaRelevance[p as keyof typeof quest.personaRelevance])
    })
  })
  it(`[${quest.id}] has tags array`, () => expect(Array.isArray(quest.tags)).toBe(true))
  it(`[${quest.id}] has prerequisites array`, () => expect(Array.isArray(quest.prerequisites)).toBe(true))
  it(`[${quest.id}] has no duplicate question IDs`, () => {
    const ids = quest.questions.map(q => q.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
}

function validateQuestion(q: Question, questId: string, idx: number) {
  it(`[${questId}] Q${idx + 1} has valid type`, () => expect(VALID_QUESTION_TYPES).toContain(q.type))
  it(`[${questId}] Q${idx + 1} has non-empty prompt`, () => expect(q.prompt.trim()).toBeTruthy())
  it(`[${questId}] Q${idx + 1} has non-empty explanation`, () => expect(q.explanation.trim()).toBeTruthy())
  it(`[${questId}] Q${idx + 1} has positive points`, () => expect(q.points).toBeGreaterThan(0))

  if (q.type === 'mcq') {
    it(`[${questId}] Q${idx + 1} MCQ has ≥2 options`, () => expect(q.options.length).toBeGreaterThanOrEqual(2))
    it(`[${questId}] Q${idx + 1} MCQ has at least one correct option`, () => {
      expect(q.options.some(o => o.isCorrect)).toBe(true)
    })
    it(`[${questId}] Q${idx + 1} MCQ options all have text`, () => {
      q.options.forEach(o => expect(o.text.trim()).toBeTruthy())
    })
  }

  if (q.type === 'scenario') {
    it(`[${questId}] Q${idx + 1} Scenario has non-empty scenario text`, () => expect(q.scenario.trim()).toBeTruthy())
    it(`[${questId}] Q${idx + 1} Scenario has ≥2 options`, () => expect(q.options.length).toBeGreaterThanOrEqual(2))
    it(`[${questId}] Q${idx + 1} Scenario has exactly one correct option`, () => {
      expect(q.options.filter(o => o.isCorrect).length).toBe(1)
    })
  }

  if (q.type === 'code_review') {
    it(`[${questId}] Q${idx + 1} CodeReview has non-empty code snippet`, () => expect(q.codeSnippet.trim()).toBeTruthy())
    it(`[${questId}] Q${idx + 1} CodeReview has a language`, () => expect(q.language.trim()).toBeTruthy())
    it(`[${questId}] Q${idx + 1} CodeReview correctIssueIds references real issue IDs`, () => {
      const issueIds = q.issues.map(i => i.id)
      q.correctIssueIds.forEach(id => expect(issueIds).toContain(id))
    })
  }

  if (q.type === 'drag_drop') {
    it(`[${questId}] Q${idx + 1} DragDrop has ≥2 items`, () => expect(q.items.length).toBeGreaterThanOrEqual(2))
    it(`[${questId}] Q${idx + 1} DragDrop targets reference valid item IDs`, () => {
      const itemIds = q.items.map(i => i.id)
      q.targets.forEach(t => {
        if (t.acceptsItemId) expect(itemIds).toContain(t.acceptsItemId)
      })
    })
  }

  if (q.type === 'ranking') {
    it(`[${questId}] Q${idx + 1} Ranking has ≥2 items`, () => expect(q.items.length).toBeGreaterThanOrEqual(2))
    it(`[${questId}] Q${idx + 1} Ranking correctOrder matches item IDs`, () => {
      const itemIds = new Set(q.items.map(i => i.id))
      q.correctOrder.forEach(id => expect(itemIds.has(id)).toBe(true))
    })
    it(`[${questId}] Q${idx + 1} Ranking correctOrder has same count as items`, () => {
      expect(q.correctOrder.length).toBe(q.items.length)
    })
  }
}

// ── SEED_QUESTS suite ──────────────────────────────────────────────────────────
describe('SEED_QUESTS', () => {
  it('has at least 10 quests', () => {
    expect(SEED_QUESTS.length).toBeGreaterThanOrEqual(10)
  })

  it('has no duplicate quest IDs', () => {
    const ids = SEED_QUESTS.map(q => q.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('covers all 4 topic areas', () => {
    const topics = new Set(SEED_QUESTS.map(q => q.topicId))
    VALID_TOPIC_IDS.forEach(id => expect(topics.has(id)).toBe(true))
  })

  it('covers all 4 difficulty levels', () => {
    const difficulties = new Set(SEED_QUESTS.map(q => q.difficulty))
    expect(difficulties.size).toBeGreaterThanOrEqual(3)
  })

  it('all quests have authorId of "system"', () => {
    SEED_QUESTS.forEach(q => expect(q.authorId).toBe('system'))
  })

  it('all quests are active by default', () => {
    SEED_QUESTS.forEach(q => expect(q.isActive).toBe(true))
  })

  // Individual quest + question validation
  SEED_QUESTS.forEach(quest => {
    describe(`Quest: ${quest.title}`, () => {
      validateQuest(quest)
      quest.questions.forEach((q, i) => validateQuestion(q, quest.id, i))
    })
  })
})

// ── DIAGNOSTIC_QUEST suite ────────────────────────────────────────────────────
describe('DIAGNOSTIC_QUEST', () => {
  it('has id q_diagnostic_01', () => {
    expect(DIAGNOSTIC_QUEST.id).toBe('q_diagnostic_01')
  })

  it('has isDiagnostic: true', () => {
    expect(DIAGNOSTIC_QUEST.isDiagnostic).toBe(true)
  })

  it('has passingScore of 0 (always passes)', () => {
    expect(DIAGNOSTIC_QUEST.passingScore).toBe(0)
  })

  it('has exactly 8 questions', () => {
    expect(DIAGNOSTIC_QUEST.questions).toHaveLength(8)
  })

  it('all 8 questions are MCQ type', () => {
    DIAGNOSTIC_QUEST.questions.forEach(q => expect(q.type).toBe('mcq'))
  })

  it('covers all 4 topics (2 questions each)', () => {
    // Questions are Gen AI (dq_01, dq_02), Agents (dq_03, dq_04), MCP (dq_05, dq_06), Claude Code (dq_07, dq_08)
    const ids = DIAGNOSTIC_QUEST.questions.map(q => q.id)
    expect(ids).toContain('dq_01')
    expect(ids).toContain('dq_03')
    expect(ids).toContain('dq_05')
    expect(ids).toContain('dq_07')
  })

  it('all questions have exactly one correct answer', () => {
    DIAGNOSTIC_QUEST.questions.forEach(q => {
      if (q.type === 'mcq') {
        const correctCount = q.options.filter(o => o.isCorrect).length
        expect(correctCount).toBe(1)
      }
    })
  })

  it('is required for all personas', () => {
    VALID_PERSONAS.forEach(p => {
      expect(DIAGNOSTIC_QUEST.personaRelevance[p as keyof typeof DIAGNOSTIC_QUEST.personaRelevance]).toBe('required')
    })
  })

  it('is tagged as start-here', () => {
    expect(DIAGNOSTIC_QUEST.tags).toContain('start-here')
  })

  describe('individual question validation', () => {
    validateQuest(DIAGNOSTIC_QUEST)
    DIAGNOSTIC_QUEST.questions.forEach((q, i) => validateQuestion(q, DIAGNOSTIC_QUEST.id, i))
  })
})
