export type CoreStatus = "active" | "completed" | "archived";
export type GoalType = "time" | "frequency" | "none";
export type RecordType = "timer" | "manual";
export type AchievementStatus =
  | "achieved"
  | "partially_achieved"
  | "not_achieved";

export type Core = {
  id: string;
  user_id: string;
  title: string;
  label: string | null;
  period_start: string;
  period_end: string;
  result_goal: string | null;
  goal_type: GoalType;
  target_minutes: number | null;
  target_frequency_per_week: number | null;
  status: CoreStatus;
  created_at: string;
  updated_at: string;
};

export type Session = {
  id: string;
  user_id: string;
  core_id: string | null;
  title: string;
  duration_minutes: number;
  focus_level: number;
  note: string | null;
  record_type: RecordType;
  started_at: string | null;
  ended_at: string | null;
  recorded_at: string;
  created_at: string;
  updated_at: string;
};

export type Review = {
  id: string;
  user_id: string;
  core_id: string;
  achievement_status: AchievementStatus;
  review_note: string | null;
  created_at: string;
  updated_at: string;
};

export type CoreSummary = {
  totalMinutes: number;
  averageFocus: number;
  coreScore: number;
  activeDays: number;
  progressRate: number | null;
};
