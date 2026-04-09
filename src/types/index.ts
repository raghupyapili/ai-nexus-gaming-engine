// ─── User Types ───────────────────────────────────────────────────────────────
export type Persona = 'software_engineer' | 'sre' | 'ops' | 'product_manager';
export type SkillLevel = 'novice' | 'practitioner' | 'expert';
export type Department = 'engineering' | 'platform' | 'operations' | 'product';

export interface UserProfile {
  id: string;
  displayName: string;
  persona: Persona;
  department: Department;
  skillLevel: SkillLevel;
  avatarSeed: string;
  createdAt: number;
  isAdmin: boolean;
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: string;
  activityDates: string[];
}

export interface QuestAttempt {
  questId: string;
  attemptedAt: number;
  score: number;
  xpEarned: number;
  timeTakenSeconds: number;
  passed: boolean;
}

export interface UserProgress {
  userId: string;
  totalXP: number;
  level: number;
  weeklyXP: number;
  weeklyXPResetAt: number;
  completedQuestIds: string[];
  questAttempts: Record<string, QuestAttempt[]>;
  earnedBadgeIds: string[];
  earnedAchievementIds: string[];
  topicXP: Record<TopicId, number>;
  streak: StreakData;
}

// ─── Quest Types ──────────────────────────────────────────────────────────────
export type TopicId = 'gen_ai' | 'agent_building' | 'mcp' | 'claude_code';
export type QuestDifficulty = 'bronze' | 'silver' | 'gold' | 'platinum';
export type QuestionType = 'mcq' | 'scenario' | 'code_review' | 'drag_drop' | 'ranking';
export type PersonaRelevance = Record<Persona, 'required' | 'recommended' | 'optional'>;

export interface Quest {
  id: string;
  title: string;
  description: string;
  topicId: TopicId;
  difficulty: QuestDifficulty;
  estimatedMinutes: number;
  xpReward: number;
  bonusXP: number;
  passingScore: number;
  timeLimitSeconds: number;
  personaRelevance: PersonaRelevance;
  prerequisites: string[];
  tags: string[];
  questions: Question[];
  isActive: boolean;
  isDiagnostic?: boolean;
  createdAt: number;
  authorId: string;
  loreText?: string;
}

// ─── Learning Resource Types ──────────────────────────────────────────────────
export type ResourceLevel = 'beginner' | 'intermediate' | 'advanced';
export type ResourceType = 'free' | 'paid' | 'freemium';

export interface LearningResource {
  id: string;
  title: string;
  provider: string;
  url: string;
  type: ResourceType;
  topicId: TopicId | 'general';
  level: ResourceLevel;
  description: string;
  durationHours?: number;
  tags: string[];
  isActive: boolean;
}

interface BaseQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  explanation: string;
  points: number;
}

export interface MCQQuestion extends BaseQuestion {
  type: 'mcq';
  options: { id: string; text: string; isCorrect: boolean }[];
  multiSelect: boolean;
}

export interface ScenarioQuestion extends BaseQuestion {
  type: 'scenario';
  scenario: string;
  options: { id: string; text: string; isCorrect: boolean; consequence: string }[];
}

export interface CodeReviewQuestion extends BaseQuestion {
  type: 'code_review';
  codeSnippet: string;
  language: string;
  issues: {
    id: string;
    lineNumbers: number[];
    description: string;
    severity: 'critical' | 'warning' | 'info';
  }[];
  correctIssueIds: string[];
}

export interface DragDropQuestion extends BaseQuestion {
  type: 'drag_drop';
  items: { id: string; label: string }[];
  targets: { id: string; label: string; acceptsItemId: string }[];
}

export interface RankingQuestion extends BaseQuestion {
  type: 'ranking';
  items: { id: string; label: string }[];
  correctOrder: string[];
}

export type Question =
  | MCQQuestion
  | ScenarioQuestion
  | CodeReviewQuestion
  | DragDropQuestion
  | RankingQuestion;

// ─── Badge / Achievement Types ────────────────────────────────────────────────
export type BadgeRarity = 'common' | 'rare' | 'epic' | 'legendary';

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: BadgeRarity;
  xpBonus: number;
  glowColor: string;
  condition: BadgeCondition;
}

export type BadgeCondition =
  | { type: 'quests_completed'; count: number }
  | { type: 'streak_days'; days: number }
  | { type: 'total_xp'; xp: number }
  | { type: 'topic_quests_completed'; topicId: TopicId; count: number }
  | { type: 'perfect_score_count'; count: number }
  | { type: 'quest_under_percent'; percent: number }
  | { type: 'level_reached'; level: number }
  | { type: 'all_topics_started' }
  | { type: 'leaderboard_rank_1' };

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  steps: AchievementStep[];
}

export interface AchievementStep {
  stepNumber: number;
  label: string;
  requiredValue: number;
  xpBonus: number;
  badgeId?: string;
}

// ─── Leaderboard Types ────────────────────────────────────────────────────────
export type LeaderboardScope = 'weekly' | 'all_time';
export type LeaderboardGroupBy = 'global' | 'topic' | 'department' | 'persona';

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  persona: Persona;
  department: Department;
  avatarSeed: string;
  xp: number;
  level: number;
  rank: number;
  delta: number;
  completedQuestCount: number;
  topBadgeId?: string;
  streak: number;
}

// ─── Admin Types ──────────────────────────────────────────────────────────────
export interface QuestDraft {
  title: string;
  description: string;
  topicId: TopicId | '';
  difficulty: QuestDifficulty | '';
  estimatedMinutes: number;
  xpReward: number;
  timeLimitSeconds: number;
  passingScore: number;
  loreText: string;
  tags: string;
  questions: Partial<Question>[];
}

// ─── Topic Meta ───────────────────────────────────────────────────────────────
export interface TopicMeta {
  id: TopicId;
  label: string;
  icon: string;
  color: string;
  glowClass: string;
  description: string;
}
