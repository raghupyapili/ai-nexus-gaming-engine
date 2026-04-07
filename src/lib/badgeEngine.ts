import type { Badge, UserProgress, QuestAttempt } from '../types'

export function evaluateNewBadges(
  progress: UserProgress,
  allBadges: Badge[],
  attempt: QuestAttempt,
  topicQuestCounts: Record<string, number>
): string[] {
  const newlyEarned: string[] = []
  const earned = new Set(progress.earnedBadgeIds)

  const totalCompleted = progress.completedQuestIds.length
  const perfectCount = Object.values(progress.questAttempts)
    .flat()
    .filter(a => a.score === 100).length
  const timePct = attempt.timeTakenSeconds / (attempt.timeTakenSeconds + 1) // placeholder

  for (const badge of allBadges) {
    if (earned.has(badge.id)) continue
    const c = badge.condition
    let unlocked = false

    if (c.type === 'quests_completed') {
      unlocked = totalCompleted >= c.count
    } else if (c.type === 'streak_days') {
      unlocked = progress.streak.currentStreak >= c.days
    } else if (c.type === 'total_xp') {
      unlocked = progress.totalXP >= c.xp
    } else if (c.type === 'topic_quests_completed') {
      const done = progress.completedQuestIds.filter(id =>
        (topicQuestCounts as Record<string, string[]>)[c.topicId]?.includes(id)
      ).length
      unlocked = done >= c.count
    } else if (c.type === 'perfect_score_count') {
      unlocked = perfectCount >= c.count
    } else if (c.type === 'level_reached') {
      unlocked = progress.level >= c.level
    } else if (c.type === 'all_topics_started') {
      const startedTopics = new Set(
        Object.keys(progress.topicXP).filter(t => (progress.topicXP as Record<string, number>)[t] > 0)
      )
      unlocked = startedTopics.size >= 4
    }

    if (unlocked) newlyEarned.push(badge.id)
  }

  return newlyEarned
}

export function updateStreak(streak: UserProgress['streak']): UserProgress['streak'] {
  const today = new Date().toISOString().split('T')[0]
  if (streak.lastActivityDate === today) return streak

  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
  const isConsecutive = streak.lastActivityDate === yesterday

  const newStreak = isConsecutive ? streak.currentStreak + 1 : 1
  return {
    currentStreak: newStreak,
    longestStreak: Math.max(streak.longestStreak, newStreak),
    lastActivityDate: today,
    activityDates: [...new Set([...streak.activityDates, today])],
  }
}
