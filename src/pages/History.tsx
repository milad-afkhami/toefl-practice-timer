import { useState } from "react";
import { useTimer } from "../context/TimerContext";
import { useUser } from "../context/UserContext";
import type { SessionLog } from "../types";

type FilterType = "all" | "Speaking" | "Writing";

export function History() {
  const { sessions } = useTimer();
  const { currentUser } = useUser();
  const [filter, setFilter] = useState<FilterType>("all");
  const [selectedSession, setSelectedSession] = useState<SessionLog | null>(null);

  // Filter sessions by current user (if selected)
  const userSessions = currentUser
    ? sessions.filter((s) => s.userId === currentUser.id)
    : sessions;

  const filteredSessions =
    filter === "all"
      ? userSessions
      : userSessions.filter((s) => s.category === filter);

  const formatDate = (isoString: string): string => {
    const date = new Date(isoString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (isoString: string): string => {
    const date = new Date(isoString);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getTotalTime = (session: SessionLog): number => {
    return session.phaseResults.reduce((acc, pr) => acc + pr.actualSec, 0);
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins === 0) return `${secs}s`;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Practice History</h1>
          {currentUser && (
            <p className="text-sm opacity-70">
              Showing {currentUser.avatar} {currentUser.name}'s sessions
            </p>
          )}
        </div>

        {/* Filter */}
        <div className="join">
          <button
            className={`btn join-item btn-sm ${filter === "all" ? "btn-active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All
          </button>
          <button
            className={`btn join-item btn-sm ${filter === "Speaking" ? "btn-active" : ""}`}
            onClick={() => setFilter("Speaking")}
          >
            Speaking
          </button>
          <button
            className={`btn join-item btn-sm ${filter === "Writing" ? "btn-active" : ""}`}
            onClick={() => setFilter("Writing")}
          >
            Writing
          </button>
        </div>
      </div>

      {filteredSessions.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📋</div>
          <h3 className="text-xl font-semibold mb-2">No sessions yet</h3>
          <p className="text-sm opacity-70">
            Complete a practice session to see it here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="table table-zebra">
            <thead>
              <tr>
                <th>Date</th>
                <th>Task</th>
                <th>Category</th>
                <th>Duration</th>
                <th>Confidence</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSessions.map((session) => (
                <tr key={session.id}>
                  <td>
                    <div>
                      <div className="font-bold">{formatDate(session.startedAt)}</div>
                      <div className="text-sm opacity-50">
                        {formatTime(session.startedAt)}
                      </div>
                    </div>
                  </td>
                  <td>{session.presetName}</td>
                  <td>
                    <span
                      className={`badge ${
                        session.category === "Speaking"
                          ? "badge-primary"
                          : "badge-accent"
                      }`}
                    >
                      {session.category}
                    </span>
                  </td>
                  <td>{formatDuration(getTotalTime(session))}</td>
                  <td>
                    {session.confidence ? (
                      <div className="flex items-center gap-1">
                        {[...Array(session.confidence)].map((_, i) => (
                          <span key={i} className="text-green-500">
                            ★
                          </span>
                        ))}
                        {[...Array(5 - session.confidence)].map((_, i) => (
                          <span key={i} className="opacity-30">
                            ★
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="opacity-50">-</span>
                    )}
                  </td>
                  <td>
                    <button
                      className="btn btn-ghost btn-xs"
                      onClick={() => setSelectedSession(session)}
                    >
                      Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Session Detail Modal */}
      {selectedSession && (
        <dialog className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg">{selectedSession.presetName}</h3>
            <p className="py-2 text-sm opacity-70">
              {formatDate(selectedSession.startedAt)} at{" "}
              {formatTime(selectedSession.startedAt)}
            </p>

            <div className="divider">Phases</div>

            <div className="space-y-2">
              {selectedSession.phaseResults.map((phase, index) => (
                <div
                  key={index}
                  className="flex justify-between items-center bg-base-200 p-2 rounded"
                >
                  <span className="badge">{phase.label}</span>
                  <div className="text-right">
                    <span className="font-mono">
                      {formatDuration(phase.actualSec)}
                    </span>
                    {phase.plannedSec && (
                      <span className="text-xs opacity-50 ml-2">
                        / {formatDuration(phase.plannedSec)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="divider">Ratings</div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-semibold">Difficulty</p>
                {selectedSession.difficulty ? (
                  <div className="flex items-center gap-1">
                    {[...Array(selectedSession.difficulty)].map((_, i) => (
                      <span key={i} className="text-orange-400">
                        ★
                      </span>
                    ))}
                    {[...Array(5 - selectedSession.difficulty)].map((_, i) => (
                      <span key={i} className="opacity-30">
                        ★
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="opacity-50">Not rated</span>
                )}
              </div>
              <div>
                <p className="text-sm font-semibold">Confidence</p>
                {selectedSession.confidence ? (
                  <div className="flex items-center gap-1">
                    {[...Array(selectedSession.confidence)].map((_, i) => (
                      <span key={i} className="text-green-400">
                        ★
                      </span>
                    ))}
                    {[...Array(5 - selectedSession.confidence)].map((_, i) => (
                      <span key={i} className="opacity-30">
                        ★
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="opacity-50">Not rated</span>
                )}
              </div>
            </div>

            {selectedSession.notes && (
              <>
                <div className="divider">Notes</div>
                <p className="text-sm bg-base-200 p-3 rounded">
                  {selectedSession.notes}
                </p>
              </>
            )}

            <div className="modal-action">
              <button
                className="btn"
                onClick={() => setSelectedSession(null)}
              >
                Close
              </button>
            </div>
          </div>
          <form method="dialog" className="modal-backdrop">
            <button onClick={() => setSelectedSession(null)}>close</button>
          </form>
        </dialog>
      )}
    </div>
  );
}
