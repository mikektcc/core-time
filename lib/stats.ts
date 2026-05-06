import type { Core, CoreSummary, Session } from "@/lib/types";

export function summarizeCore(core: Core, sessions: Session[]): CoreSummary {
  const coreSessions = sessions.filter((session) => session.core_id === core.id);
  const totalMinutes = coreSessions.reduce(
    (sum, session) => sum + session.duration_minutes,
    0
  );
  const coreScore = coreSessions.reduce(
    (sum, session) => sum + session.duration_minutes * session.focus_level,
    0
  );
  const averageFocus =
    coreSessions.length === 0
      ? 0
      : coreSessions.reduce((sum, session) => sum + session.focus_level, 0) /
        coreSessions.length;
  const activeDays = new Set(
    coreSessions.map((session) => session.recorded_at.slice(0, 10))
  ).size;
  const progressRate =
    core.goal_type === "time" && core.target_minutes
      ? Math.min(100, Math.round((totalMinutes / core.target_minutes) * 100))
      : null;

  return { totalMinutes, averageFocus, coreScore, activeDays, progressRate };
}

export function summarizeSessions(sessions: Session[]) {
  const totalMinutes = sessions.reduce(
    (sum, session) => sum + session.duration_minutes,
    0
  );
  const coreScore = sessions.reduce(
    (sum, session) => sum + session.duration_minutes * session.focus_level,
    0
  );
  const averageFocus =
    sessions.length === 0
      ? 0
      : sessions.reduce((sum, session) => sum + session.focus_level, 0) /
        sessions.length;

  return { totalMinutes, coreScore, averageFocus };
}

export function filterToday(sessions: Session[]) {
  const today = new Date().toISOString().slice(0, 10);
  return sessions.filter((session) => session.recorded_at.slice(0, 10) === today);
}
