// ============================================================
// Domain Entities & Types
// ============================================================

export type UserRole = 'USER' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: UserRole;
  avatarUrl: string | null;
  totalEmissions: number;
  streak: number;
  points: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserPublic {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl: string | null;
  totalEmissions: number;
  streak: number;
  points: number;
  createdAt: Date;
}

export type EmissionCategory = 'transport' | 'electricity' | 'food' | 'waste' | 'lifestyle';

export interface Emission {
  id: string;
  userId: string;
  category: EmissionCategory;
  subcategory: string;
  quantity: number;
  unit: string;
  co2Amount: number;
  factorId: string | null;
  notes: string | null;
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmissionFactor {
  id: string;
  category: string;
  subcategory: string;
  label: string;
  factor: number;
  unit: string;
  source: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type GoalStatus = 'active' | 'completed' | 'failed';
export type GoalPeriod = 'weekly' | 'monthly' | 'yearly';

export interface Goal {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  targetReduction: number;
  baselineEmission: number;
  period: GoalPeriod;
  startDate: Date;
  endDate: Date;
  status: GoalStatus;
  createdAt: Date;
  updatedAt: Date;
}

export type ChallengeDifficulty = 'easy' | 'medium' | 'hard';
export type ChallengeStatus = 'active' | 'completed' | 'failed';

export interface Challenge {
  id: string;
  title: string;
  description: string;
  category: string;
  points: number;
  difficulty: ChallengeDifficulty;
  durationDays: number;
  targetReduction: number;
  isActive: boolean;
  startDate: Date;
  endDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ChallengeParticipant {
  id: string;
  userId: string;
  challengeId: string;
  status: ChallengeStatus;
  progress: number;
  joinedAt: Date;
  completedAt: Date | null;
}

export type AchievementType =
  | 'first_log'
  | 'streak_7'
  | 'streak_30'
  | 'reducer_10'
  | 'reducer_50'
  | 'challenge_complete'
  | 'top_10'
  | 'eco_warrior'
  | 'data_driven'
  | 'goal_setter';

export interface Achievement {
  id: string;
  userId: string;
  type: AchievementType;
  title: string;
  description: string;
  icon: string;
  points: number;
  earnedAt: Date;
}

export type NotificationType = 'achievement' | 'reminder' | 'challenge' | 'tip' | 'system';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  actionUrl: string | null;
  createdAt: Date;
}

export type OffsetCategory = 'reforestation' | 'renewable' | 'ocean' | 'community';

export interface OffsetProject {
  id: string;
  name: string;
  description: string;
  category: OffsetCategory;
  location: string;
  imageUrl: string | null;
  url: string;
  pricePerTon: number;
  provider: string;
  rating: number;
  isActive: boolean;
}

export type TipImpact = 'low' | 'medium' | 'high';

export interface Tip {
  id: string;
  category: string;
  title: string;
  content: string;
  impact: TipImpact;
  potentialSaving: number;
  isActive: boolean;
}

// ============================================================
// API Response Types
// ============================================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface EmissionSummary {
  totalEmissions: number;
  periodEmissions: number;
  previousPeriodEmissions: number;
  changePercent: number;
  dailyAverage: number;
  categoryBreakdown: CategoryBreakdown[];
  periodData: PeriodDataPoint[];
}

export interface CategoryBreakdown {
  category: EmissionCategory;
  amount: number;
  percentage: number;
  color: string;
}

export interface PeriodDataPoint {
  label: string;
  date: string;
  amount: number;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  avatarUrl: string | null;
  totalReduction: number;
  points: number;
  streak: number;
}

export interface InsightData {
  type: 'trend' | 'anomaly' | 'projection' | 'comparison' | 'recommendation';
  title: string;
  description: string;
  value?: number;
  unit?: string;
  severity: 'info' | 'success' | 'warning' | 'danger';
  icon: string;
}

// ============================================================
// Constants
// ============================================================

export const CATEGORY_COLORS: Record<EmissionCategory, string> = {
  transport: '#3b82f6',
  electricity: '#f59e0b',
  food: '#10b981',
  waste: '#ef4444',
  lifestyle: '#8b5cf6',
};

export const CATEGORY_LABELS: Record<EmissionCategory, string> = {
  transport: 'Transportation',
  electricity: 'Electricity',
  food: 'Food & Diet',
  waste: 'Waste',
  lifestyle: 'Lifestyle',
};

export const CATEGORY_ICONS: Record<EmissionCategory, string> = {
  transport: 'Car',
  electricity: 'Zap',
  food: 'UtensilsCrossed',
  waste: 'Trash2',
  lifestyle: 'ShoppingBag',
};

export const ACHIEVEMENT_DEFINITIONS: Record<string, { title: string; description: string; icon: string; points: number }> = {
  first_log: { title: 'First Step', description: 'Logged your first carbon emission', icon: '🌱', points: 10 },
  streak_7: { title: 'Week Warrior', description: 'Maintained a 7-day logging streak', icon: '🔥', points: 50 },
  streak_30: { title: 'Monthly Master', description: 'Maintained a 30-day logging streak', icon: '⚡', points: 200 },
  reducer_10: { title: 'Carbon Cutter', description: 'Reduced emissions by 10% from baseline', icon: '✂️', points: 100 },
  reducer_50: { title: 'Eco Champion', description: 'Reduced emissions by 50% from baseline', icon: '🏆', points: 500 },
  challenge_complete: { title: 'Challenge Accepted', description: 'Completed your first sustainability challenge', icon: '🎯', points: 75 },
  top_10: { title: 'Leaderboard Star', description: 'Reached the top 10 on the leaderboard', icon: '⭐', points: 150 },
  eco_warrior: { title: 'Eco Warrior', description: 'Logged emissions for 100+ days', icon: '🛡️', points: 300 },
  data_driven: { title: 'Data Driven', description: 'Logged 500+ emission entries', icon: '📊', points: 250 },
  goal_setter: { title: 'Goal Setter', description: 'Completed 5 carbon reduction goals', icon: '🎯', points: 200 },
};
