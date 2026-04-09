import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  UserProfile, UserProgress, Quest, Badge,
  LeaderboardEntry, LeaderboardScope, QuestAttempt,
  QuestDraft, TopicId, LearningResource,
} from '../types'
import { SEED_QUESTS } from '../data/quests'
import { DIAGNOSTIC_QUEST } from '../data/diagnosticQuest'
import { SEED_RESOURCES } from '../data/learningResources'
import { BADGES } from '../data/badges'
import { SEED_LEADERBOARD } from '../data/seedLeaderboard'

const ALL_QUESTS = [DIAGNOSTIC_QUEST, ...SEED_QUESTS]
import { levelFromXP } from '../lib/constants'
import { evaluateNewBadges, updateStreak } from '../lib/badgeEngine'

// ─── User Store ───────────────────────────────────────────────────────────────
interface UserStore {
  profile: UserProfile | null
  progress: UserProgress | null
  setProfile: (p: UserProfile) => void
  addXP: (amount: number, topicId?: TopicId) => void
  completeQuest: (attempt: QuestAttempt, topicId: TopicId) => string[]
  resetProfile: () => void
}

const defaultProgress = (userId: string): UserProgress => ({
  userId,
  totalXP: 0,
  level: 1,
  weeklyXP: 0,
  weeklyXPResetAt: getNextMonday(),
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
})

function getNextMonday(): number {
  const d = new Date()
  const day = d.getDay()
  const diff = day === 0 ? 1 : 8 - day
  d.setDate(d.getDate() + diff)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      profile: null,
      progress: null,
      setProfile: (p) => set({ profile: p, progress: defaultProgress(p.id) }),
      addXP: (amount, topicId) => {
        const { progress } = get()
        if (!progress) return
        const totalXP = progress.totalXP + amount
        const level = levelFromXP(totalXP)
        const topicXP = { ...progress.topicXP }
        if (topicId) topicXP[topicId] = (topicXP[topicId] ?? 0) + amount
        set({ progress: { ...progress, totalXP, level, weeklyXP: progress.weeklyXP + amount, topicXP } })
      },
      completeQuest: (attempt, topicId) => {
        const { progress } = get()
        if (!progress) return []
        const newStreak = updateStreak(progress.streak)
        const wasCompleted = progress.completedQuestIds.includes(attempt.questId)
        const completedQuestIds = wasCompleted
          ? progress.completedQuestIds
          : [...progress.completedQuestIds, attempt.questId]
        const attempts = {
          ...progress.questAttempts,
          [attempt.questId]: [...(progress.questAttempts[attempt.questId] ?? []), attempt],
        }
        const totalXP = progress.totalXP + attempt.xpEarned
        const level = levelFromXP(totalXP)
        const topicXP = { ...progress.topicXP }
        topicXP[topicId] = (topicXP[topicId] ?? 0) + attempt.xpEarned

        // Build topic quest id map for badge engine
        const topicQuestIds: Record<string, string[]> = {}
        SEED_QUESTS.forEach(q => {
          if (!topicQuestIds[q.topicId]) topicQuestIds[q.topicId] = []
          topicQuestIds[q.topicId].push(q.id)
        })

        const updatedProgress: UserProgress = {
          ...progress,
          totalXP,
          level,
          weeklyXP: progress.weeklyXP + attempt.xpEarned,
          completedQuestIds,
          questAttempts: attempts,
          topicXP,
          streak: newStreak,
        }

        const newBadges = evaluateNewBadges(updatedProgress, BADGES, attempt, topicQuestIds)
        if (newBadges.length > 0) {
          updatedProgress.earnedBadgeIds = [...updatedProgress.earnedBadgeIds, ...newBadges]
        }

        set({ progress: updatedProgress })
        return newBadges
      },
      resetProfile: () => set({ profile: null, progress: null }),
    }),
    { name: 'aige_user' }
  )
)

// ─── Quest Store ──────────────────────────────────────────────────────────────
interface QuestStore {
  quests: Quest[]
  addQuest: (q: Quest) => void
  updateQuest: (id: string, updates: Partial<Quest>) => void
  deleteQuest: (id: string) => void
}

export const useQuestStore = create<QuestStore>()(
  persist(
    (set, get) => ({
      quests: ALL_QUESTS,
      addQuest: (q) => set({ quests: [...get().quests, q] }),
      updateQuest: (id, updates) =>
        set({ quests: get().quests.map(q => q.id === id ? { ...q, ...updates } : q) }),
      deleteQuest: (id) => set({ quests: get().quests.filter(q => q.id !== id) }),
    }),
    {
      name: 'aige_quests',
      merge: (persisted, current) => {
        const p = persisted as Partial<QuestStore>
        const storedIds = new Set((p.quests ?? []).map(q => q.id))
        const missing = ALL_QUESTS.filter(q => !storedIds.has(q.id))
        return { ...current, ...p, quests: [...missing, ...(p.quests ?? current.quests)] }
      },
    }
  )
)

// ─── Leaderboard Store ────────────────────────────────────────────────────────
interface LeaderboardStore {
  entries: LeaderboardEntry[]
  scope: LeaderboardScope
  setScope: (s: LeaderboardScope) => void
  upsertEntry: (entry: LeaderboardEntry) => void
}

export const useLeaderboardStore = create<LeaderboardStore>()(
  persist(
    (set, get) => ({
      entries: SEED_LEADERBOARD,
      scope: 'all_time',
      setScope: (scope) => set({ scope }),
      upsertEntry: (entry) => {
        const existing = get().entries.find(e => e.userId === entry.userId)
        if (existing) {
          set({ entries: get().entries.map(e => e.userId === entry.userId ? entry : e) })
        } else {
          set({ entries: [...get().entries, entry] })
        }
      },
    }),
    { name: 'aige_leaderboard' }
  )
)

// ─── UI Store (not persisted) ─────────────────────────────────────────────────
interface UIStore {
  activeModal: string | null
  pendingXP: number
  pendingBadges: Badge[]
  sidebarCollapsed: boolean
  setModal: (id: string | null) => void
  triggerXP: (amount: number) => void
  clearXP: () => void
  pushBadge: (b: Badge) => void
  popBadge: () => void
  toggleSidebar: () => void
}

export const useUIStore = create<UIStore>((set, get) => ({
  activeModal: null,
  pendingXP: 0,
  pendingBadges: [],
  sidebarCollapsed: false,
  setModal: (id) => set({ activeModal: id }),
  triggerXP: (amount) => set({ pendingXP: amount }),
  clearXP: () => set({ pendingXP: 0 }),
  pushBadge: (b) => set({ pendingBadges: [...get().pendingBadges, b] }),
  popBadge: () => set({ pendingBadges: get().pendingBadges.slice(1) }),
  toggleSidebar: () => set({ sidebarCollapsed: !get().sidebarCollapsed }),
}))

// ─── Admin Store (not persisted) ──────────────────────────────────────────────
interface AdminStore {
  isAdminMode: boolean
  questDraft: QuestDraft | null
  toggleAdminMode: (password: string) => boolean
  setQuestDraft: (d: QuestDraft) => void
  clearDraft: () => void
}

const ADMIN_PASSWORD = 'aige2024'

export const useAdminStore = create<AdminStore>((set) => ({
  isAdminMode: false,
  questDraft: null,
  toggleAdminMode: (password) => {
    if (password === ADMIN_PASSWORD) {
      set({ isAdminMode: true })
      return true
    }
    return false
  },
  setQuestDraft: (d) => set({ questDraft: d }),
  clearDraft: () => set({ questDraft: null }),
}))

// ─── Resource Store ───────────────────────────────────────────────────────────
interface ClickLogEntry {
  resourceId: string
  userId: string
  clickedAt: number
  questScore?: number
}

interface ResourceStore {
  resources: LearningResource[]
  clickLog: ClickLogEntry[]
  addResource: (r: LearningResource) => void
  updateResource: (id: string, updates: Partial<LearningResource>) => void
  deleteResource: (id: string) => void
  logClick: (resourceId: string, userId: string, questScore?: number) => void
}

export const useResourceStore = create<ResourceStore>()(
  persist(
    (set, get) => ({
      resources: SEED_RESOURCES,
      clickLog: [],
      addResource: (r) => set({ resources: [...get().resources, r] }),
      updateResource: (id, updates) =>
        set({ resources: get().resources.map(r => r.id === id ? { ...r, ...updates } : r) }),
      deleteResource: (id) => set({ resources: get().resources.filter(r => r.id !== id) }),
      logClick: (resourceId, userId, questScore) =>
        set({
          clickLog: [
            ...get().clickLog,
            { resourceId, userId, clickedAt: Date.now(), questScore },
          ],
        }),
    }),
    {
      name: 'aige_resources',
      merge: (persisted, current) => {
        const p = persisted as Partial<ResourceStore>
        const storedIds = new Set((p.resources ?? []).map(r => r.id))
        const missing = SEED_RESOURCES.filter(r => !storedIds.has(r.id))
        return { ...current, ...p, resources: [...missing, ...(p.resources ?? current.resources)] }
      },
    }
  )
)

// ─── Super Admin Store ────────────────────────────────────────────────────────
interface SuperAdminStore {
  isSuperAdmin: boolean
  unlock: (password: string) => boolean
  lock: () => void
}

const SUPER_ADMIN_PASSWORD = 'nexus_ops_2024'

export const useSuperAdminStore = create<SuperAdminStore>()(
  persist(
    (set) => ({
      isSuperAdmin: false,
      unlock: (password) => {
        if (password === SUPER_ADMIN_PASSWORD) {
          set({ isSuperAdmin: true })
          return true
        }
        return false
      },
      lock: () => set({ isSuperAdmin: false }),
    }),
    { name: 'aige_superadmin' }
  )
)
