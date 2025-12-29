import { useMemo } from "react";
import { useTimer } from "../context/TimerContext";
import { useUser } from "../context/UserContext";

export function Stats() {
  const { sessions } = useTimer();
  const { currentUser } = useUser();

  // Filter sessions by current user (if selected)
  const userSessions = currentUser
    ? sessions.filter((s) => s.userId === currentUser.id)
    : sessions;

  const stats = useMemo(() => {
    if (userSessions.length === 0) {
      return {
        totalMinutes: 0,
        weekMinutes: 0,
        monthMinutes: 0,
        totalSessions: 0,
        speakingSessions: 0,
        writingSessions: 0,
        streak: 0,
        avgConfidence: 0,
        confidenceTrend: [] as { date: string; confidence: number }[],
        taskBreakdown: [] as { task: string; count: number }[],
      };
    }

    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    let totalSeconds = 0;
    let weekSeconds = 0;
    let monthSeconds = 0;
    let speakingCount = 0;
    let writingCount = 0;
    let totalConfidence = 0;
    let confidenceCount = 0;

    const taskCounts: Record<string, number> = {};
    const dailyConfidence: Record<string, number[]> = {};

    userSessions.forEach((session) => {
      const sessionDate = new Date(session.startedAt);
      const sessionSeconds = session.phaseResults.reduce(
        (acc, pr) => acc + pr.actualSec,
        0
      );

      totalSeconds += sessionSeconds;

      if (sessionDate >= startOfWeek) {
        weekSeconds += sessionSeconds;
      }

      if (sessionDate >= startOfMonth) {
        monthSeconds += sessionSeconds;
      }

      if (session.category === "Speaking") {
        speakingCount++;
      } else {
        writingCount++;
      }

      taskCounts[session.presetName] = (taskCounts[session.presetName] || 0) + 1;

      if (session.confidence) {
        totalConfidence += session.confidence;
        confidenceCount++;

        const dateKey = sessionDate.toISOString().split("T")[0];
        if (!dailyConfidence[dateKey]) {
          dailyConfidence[dateKey] = [];
        }
        dailyConfidence[dateKey].push(session.confidence);
      }
    });

    // Calculate streak
    const sessionDates = new Set(
      userSessions.map((s) => new Date(s.startedAt).toDateString())
    );

    let streak = 0;
    const checkDate = new Date();
    checkDate.setHours(0, 0, 0, 0);

    if (!sessionDates.has(checkDate.toDateString())) {
      checkDate.setDate(checkDate.getDate() - 1);
      if (!sessionDates.has(checkDate.toDateString())) {
        streak = 0;
      }
    }

    if (streak === 0 && sessionDates.has(new Date().toDateString())) {
      streak = 0;
    }

    while (sessionDates.has(checkDate.toDateString())) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    }

    // Confidence trend (last 7 days with data)
    const confidenceTrend = Object.entries(dailyConfidence)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-7)
      .map(([date, values]) => ({
        date,
        confidence: values.reduce((a, b) => a + b, 0) / values.length,
      }));

    // Task breakdown
    const taskBreakdown = Object.entries(taskCounts)
      .map(([task, count]) => ({ task, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      totalMinutes: Math.round(totalSeconds / 60),
      weekMinutes: Math.round(weekSeconds / 60),
      monthMinutes: Math.round(monthSeconds / 60),
      totalSessions: userSessions.length,
      speakingSessions: speakingCount,
      writingSessions: writingCount,
      streak,
      avgConfidence: confidenceCount > 0 ? totalConfidence / confidenceCount : 0,
      confidenceTrend,
      taskBreakdown,
    };
  }, [userSessions]);

  if (userSessions.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Statistics</h1>
          {currentUser && (
            <p className="text-sm opacity-70">
              {currentUser.avatar} {currentUser.name}'s stats
            </p>
          )}
        </div>
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📊</div>
          <h3 className="text-xl font-semibold mb-2">No data yet</h3>
          <p className="text-sm opacity-70">
            {currentUser
              ? `${currentUser.name} hasn't completed any sessions yet.`
              : "Complete some practice sessions to see your stats."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Statistics</h1>
        {currentUser && (
          <p className="text-sm opacity-70">
            {currentUser.avatar} {currentUser.name}'s stats
          </p>
        )}
      </div>

      {/* Overview Stats */}
      <div className="stats stats-vertical lg:stats-horizontal shadow w-full bg-base-200">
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
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div className="stat-title">This Week</div>
          <div className="stat-value text-primary">{stats.weekMinutes}m</div>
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
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          <div className="stat-title">This Month</div>
          <div className="stat-value text-secondary">{stats.monthMinutes}m</div>
          <div className="stat-desc">practice time</div>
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
            </svg>
          </div>
          <div className="stat-title">Streak</div>
          <div className="stat-value text-accent">{stats.streak}</div>
          <div className="stat-desc">day{stats.streak !== 1 ? "s" : ""}</div>
        </div>

        <div className="stat">
          <div className="stat-figure text-info">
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
                d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
              />
            </svg>
          </div>
          <div className="stat-title">Total Sessions</div>
          <div className="stat-value text-info">{stats.totalSessions}</div>
          <div className="stat-desc">all time</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Breakdown */}
        <div className="card bg-base-200 shadow">
          <div className="card-body">
            <h2 className="card-title">Practice by Task</h2>

            <div className="flex justify-center gap-8 my-4">
              <div className="text-center">
                <div className="radial-progress text-primary" style={{ "--value": (stats.speakingSessions / stats.totalSessions) * 100, "--size": "6rem" } as React.CSSProperties}>
                  {stats.speakingSessions}
                </div>
                <p className="text-sm mt-2">Speaking</p>
              </div>
              <div className="text-center">
                <div className="radial-progress text-accent" style={{ "--value": (stats.writingSessions / stats.totalSessions) * 100, "--size": "6rem" } as React.CSSProperties}>
                  {stats.writingSessions}
                </div>
                <p className="text-sm mt-2">Writing</p>
              </div>
            </div>

            {stats.taskBreakdown.length > 0 && (
              <div className="space-y-2 mt-4">
                <h3 className="text-sm font-semibold opacity-70">Top Tasks</h3>
                {stats.taskBreakdown.map((item, index) => (
                  <div key={item.task} className="flex items-center gap-2">
                    <span className="badge badge-sm">{index + 1}</span>
                    <span className="flex-1 text-sm">{item.task}</span>
                    <span className="text-sm font-semibold">{item.count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Confidence Trend */}
        <div className="card bg-base-200 shadow">
          <div className="card-body">
            <h2 className="card-title">Confidence Trend</h2>

            <div className="flex items-center justify-center py-4">
              <div className="text-center">
                <div className="text-5xl font-bold">
                  {stats.avgConfidence.toFixed(1)}
                </div>
                <p className="text-sm opacity-70">Average Confidence</p>
                <div className="rating rating-lg mt-2">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <input
                      key={value}
                      type="radio"
                      className="mask mask-star-2 bg-green-400"
                      checked={Math.round(stats.avgConfidence) === value}
                      readOnly
                    />
                  ))}
                </div>
              </div>
            </div>

            {stats.confidenceTrend.length > 0 && (
              <div className="mt-4">
                <h3 className="text-sm font-semibold opacity-70 mb-2">
                  Recent Days
                </h3>
                <div className="flex items-end justify-between gap-1 h-24">
                  {stats.confidenceTrend.map((day) => (
                    <div
                      key={day.date}
                      className="flex-1 flex flex-col items-center"
                    >
                      <div
                        className="w-full bg-green-500 rounded-t"
                        style={{ height: `${(day.confidence / 5) * 100}%` }}
                      ></div>
                      <span className="text-xs opacity-50 mt-1">
                        {new Date(day.date).getDate()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* All-Time Stats */}
      <div className="card bg-base-200 shadow">
        <div className="card-body">
          <h2 className="card-title">All-Time Summary</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
            <div className="text-center">
              <div className="text-3xl font-bold">{stats.totalMinutes}</div>
              <p className="text-sm opacity-70">Total Minutes</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">{stats.totalSessions}</div>
              <p className="text-sm opacity-70">Total Sessions</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">
                {stats.totalSessions > 0
                  ? Math.round(stats.totalMinutes / stats.totalSessions)
                  : 0}
              </div>
              <p className="text-sm opacity-70">Avg. Minutes/Session</p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold">
                {Math.round((stats.totalMinutes / 60) * 10) / 10}
              </div>
              <p className="text-sm opacity-70">Total Hours</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
