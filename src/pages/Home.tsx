import { useNavigate } from "react-router-dom";
import { useTimer } from "../context/TimerContext";
import { useUser } from "../context/UserContext";
import { PRESETS } from "../data/presets";
import { PresetCard } from "../components/PresetCard";
import type { Preset } from "../types";

export function Home() {
  const navigate = useNavigate();
  const { isActive, timerState, sessions, startTimer } = useTimer();
  const { currentUser } = useUser();

  // Filter sessions by current user (if selected)
  const userSessions = currentUser
    ? sessions.filter((s) => s.userId === currentUser.id)
    : sessions;

  // Quick start presets - most commonly used
  const quickStartPresets = PRESETS.filter((p) =>
    ["speaking-1", "speaking-2", "integrated-writing", "academic-discussion"].includes(p.id)
  );

  const handleStart = (preset: Preset) => {
    startTimer(preset);
    navigate("/timer");
  };

  // Calculate stats
  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  const weekSessions = userSessions.filter(
    (s) => new Date(s.startedAt) >= startOfWeek
  );

  const minutesThisWeek = Math.round(
    weekSessions.reduce((acc, s) => {
      const total = s.phaseResults.reduce((a, p) => a + p.actualSec, 0);
      return acc + total;
    }, 0) / 60
  );

  const attemptsThisWeek = weekSessions.length;

  // Calculate streak
  const calculateStreak = () => {
    if (userSessions.length === 0) return 0;

    const sessionDates = new Set(
      userSessions.map((s) => new Date(s.startedAt).toDateString())
    );

    let streak = 0;
    const checkDate = new Date();
    checkDate.setHours(0, 0, 0, 0);

    // Check if practiced today
    if (!sessionDates.has(checkDate.toDateString())) {
      // Check yesterday
      checkDate.setDate(checkDate.getDate() - 1);
      if (!sessionDates.has(checkDate.toDateString())) {
        return 0; // No practice today or yesterday
      }
    }

    // Count consecutive days
    while (sessionDates.has(checkDate.toDateString())) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    }

    return streak;
  };

  const streak = calculateStreak();

  return (
    <div className="space-y-8">
      {/* Continue Active Session */}
      {isActive && timerState && (
        <div className="alert alert-info shadow-lg">
          <div className="flex-1">
            <span>
              Active session: <strong>{timerState.presetName}</strong>
            </span>
          </div>
          <button
            className="btn btn-sm btn-primary"
            onClick={() => navigate("/timer")}
          >
            Continue
          </button>
        </div>
      )}

      {/* Stats Summary */}
      <div className="stats stats-vertical sm:stats-horizontal shadow w-full bg-base-200">
        <div className="stat">
          <div className="stat-figure text-primary">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              className="inline-block w-8 h-8 stroke-current"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
              />
            </svg>
          </div>
          <div className="stat-title">This Week</div>
          <div className="stat-value text-primary">{minutesThisWeek}m</div>
          <div className="stat-desc">practice time</div>
        </div>

        <div className="stat">
          <div className="stat-figure text-secondary">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              className="inline-block w-8 h-8 stroke-current"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          </div>
          <div className="stat-title">Attempts</div>
          <div className="stat-value text-secondary">{attemptsThisWeek}</div>
          <div className="stat-desc">this week</div>
        </div>

        <div className="stat">
          <div className="stat-figure text-accent">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              className="inline-block w-8 h-8 stroke-current"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z"
              />
            </svg>
          </div>
          <div className="stat-title">Streak</div>
          <div className="stat-value text-accent">{streak}</div>
          <div className="stat-desc">day{streak !== 1 ? "s" : ""}</div>
        </div>
      </div>

      {/* Quick Start */}
      <section>
        <h2 className="text-2xl font-bold mb-4">Quick Start</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {quickStartPresets.map((preset) => (
            <PresetCard
              key={preset.id}
              preset={preset}
              onStart={handleStart}
              compact
            />
          ))}
        </div>
      </section>

      {/* All Presets Preview */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">All Tasks</h2>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => navigate("/library")}
          >
            View All →
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {PRESETS.slice(0, 3).map((preset) => (
            <PresetCard key={preset.id} preset={preset} onStart={handleStart} />
          ))}
        </div>
      </section>
    </div>
  );
}
