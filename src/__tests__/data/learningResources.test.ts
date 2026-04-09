import { describe, it, expect } from 'vitest'
import { SEED_RESOURCES } from '../../data/learningResources'

const VALID_TYPES = ['free', 'paid', 'freemium']
const VALID_LEVELS = ['beginner', 'intermediate', 'advanced']
const VALID_TOPICS = ['gen_ai', 'agent_building', 'mcp', 'claude_code', 'general']

describe('SEED_RESOURCES', () => {
  it('has at least 15 resources', () => {
    expect(SEED_RESOURCES.length).toBeGreaterThanOrEqual(15)
  })

  it('has no duplicate IDs', () => {
    const ids = SEED_RESOURCES.map(r => r.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('covers all 4 main topics', () => {
    const topics = new Set(SEED_RESOURCES.map(r => r.topicId))
    expect(topics.has('gen_ai')).toBe(true)
    expect(topics.has('agent_building')).toBe(true)
    expect(topics.has('mcp')).toBe(true)
    expect(topics.has('claude_code')).toBe(true)
  })

  it('covers all 3 difficulty levels', () => {
    const levels = new Set(SEED_RESOURCES.map(r => r.level))
    VALID_LEVELS.forEach(l => expect(levels.has(l)).toBe(true))
  })

  it('includes both free and paid resources', () => {
    const types = new Set(SEED_RESOURCES.map(r => r.type))
    expect(types.has('free')).toBe(true)
    expect(types.has('paid')).toBe(true)
  })

  it('all resources are active by default', () => {
    SEED_RESOURCES.forEach(r => expect(r.isActive).toBe(true))
  })

  describe('individual resource validation', () => {
    SEED_RESOURCES.forEach(r => {
      describe(`Resource: ${r.title}`, () => {
        it('has a non-empty id', () => expect(r.id).toBeTruthy())
        it('has a non-empty title', () => expect(r.title.trim()).toBeTruthy())
        it('has a non-empty provider', () => expect(r.provider.trim()).toBeTruthy())
        it('has a valid URL format', () => {
          expect(r.url).toMatch(/^https?:\/\//)
        })
        it('has a valid type', () => expect(VALID_TYPES).toContain(r.type))
        it('has a valid topicId', () => expect(VALID_TOPICS).toContain(r.topicId))
        it('has a valid level', () => expect(VALID_LEVELS).toContain(r.level))
        it('has a non-empty description', () => expect(r.description.trim()).toBeTruthy())
        it('has a tags array', () => expect(Array.isArray(r.tags)).toBe(true))

        if (r.durationHours !== undefined) {
          it('has positive durationHours when defined', () => {
            expect(r.durationHours).toBeGreaterThan(0)
          })
        }
      })
    })
  })
})
