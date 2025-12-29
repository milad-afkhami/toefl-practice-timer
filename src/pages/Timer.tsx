import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTimer } from "../context/TimerContext";
import { CoachNotesDrawer } from "../components/CoachNotesDrawer";
import { getPresetById } from "../data/presets";

const phaseColors: Record<string, string> = {
  Read: "text-info",
  Listen: "text-secondary",
  Prep: "text-warning",
  BeginSpeaking: "text-success",
  Speak: "text-primary",
  Write: "text-accent",
  Break: "text-neutral",
};

const phaseBgColors: Record<string, string> = {
  Read: "bg-info",
  Listen: "bg-secondary",
  Prep: "bg-warning",
  BeginSpeaking: "bg-success",
  Speak: "bg-primary",
  Write: "bg-accent",
  Break: "bg-neutral",
};

export function Timer() {
  const navigate = useNavigate();
  const {
    timerState,
    timeRemaining,
    isActive,
    pauseTimer,
    resumeTimer,
    skipPhase,
    restartPhase,
    endTimer,
    advanceManualPhase,
  } = useTimer();

  const [showDrawer, setShowDrawer] = useState(false);

  // Redirect if no active timer
  useEffect(() => {
    if (!isActive) {
      navigate("/");
    }
  }, [isActive, navigate]);

  if (!timerState) {
    return null;
  }

  const currentPhase = timerState.phases[timerState.currentPhaseIndex];
  const isManualPhase = currentPhase?.durationSec === undefined;
  const isBeginSpeakingPhase = currentPhase?.label === "BeginSpeaking";
  const preset = getPresetById(timerState.presetId);
  const coachNotes = preset?.coachNotes || [];

  // Filter out BeginSpeaking phases for display in progress indicators
  const displayPhases = timerState.phases.filter(p => p.label !== "BeginSpeaking");

  // Format time display
  const formatTime = (seconds: number | null): string => {
    if (seconds === null) return "--:--";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Calculate progress percentage
  const getProgress = (): number => {
    if (!currentPhase?.durationSec || timeRemaining === null) return 0;
    return ((currentPhase.durationSec - timeRemaining) / currentPhase.durationSec) * 100;
  };

  // Calculate radial progress value (0-100)
  const progressValue = Math.min(100, Math.max(0, getProgress()));

  // Warning state (5 seconds remaining)
  const isWarning = timeRemaining !== null && timeRemaining <= 5 && timeRemaining > 0;

  return (
    <div className="min-h-[calc(100vh-200px)] flex flex-col items-center justify-center space-y-8">
      {/* Task Name */}
      <div className="text-center">
        <h1 className="text-2xl font-bold">{timerState.presetName}</h1>
        <p className="text-sm opacity-70">
          Phase {timerState.currentPhaseIndex + 1} of {timerState.phases.length}
        </p>
      </div>

      {/* Phase Progress Indicators (hide BeginSpeaking transition phase) */}
      <div className="flex gap-2 flex-wrap justify-center max-w-md">
        {displayPhases.map((phase) => {
          const originalIndex = timerState.phases.indexOf(phase);
          return (
            <div
              key={phase.id}
              className={`badge ${
                originalIndex < timerState.currentPhaseIndex
                  ? "badge-success"
                  : originalIndex === timerState.currentPhaseIndex ||
                    (isBeginSpeakingPhase && originalIndex === timerState.currentPhaseIndex + 1)
                  ? phaseBgColors[phase.label] + " text-base-100"
                  : "badge-outline"
              }`}
            >
              {phase.label}
            </div>
          );
        })}
      </div>

      {/* BeginSpeaking Full-Screen Overlay */}
      {isBeginSpeakingPhase && (
        <div className="fixed inset-0 bg-success/95 flex flex-col items-center justify-center z-50 animate-pulse">
          <div className="text-center text-success-content">
            <div className="text-6xl mb-6">🎙️</div>
            <h2 className="text-5xl md:text-6xl font-bold mb-4 tracking-wide">
              Begin Speaking Now
            </h2>
            <p className="text-2xl opacity-90">
              Your response time starts in {timeRemaining} second{timeRemaining !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
      )}

      {/* Timer Card */}
      <div className="card bg-base-200 shadow-xl w-full max-w-md">
        <div className="card-body items-center text-center">
          {/* Phase Label */}
          <div
            className={`badge badge-lg ${phaseBgColors[currentPhase.label]} text-base-100 mb-4`}
          >
            {isBeginSpeakingPhase ? "Get Ready!" : currentPhase.label}
          </div>

          {/* Timer Display */}
          {isManualPhase ? (
            <div className="flex flex-col items-center gap-4">
              <div className="text-6xl font-mono font-bold opacity-50">∞</div>
              <p className="text-sm opacity-70">
                This phase has no time limit. Click "Continue" when ready.
              </p>
              <button
                className="btn btn-primary btn-lg"
                onClick={advanceManualPhase}
              >
                Continue to Next Phase
              </button>
            </div>
          ) : (
            <>
              {/* Radial Progress */}
              <div
                className={`radial-progress ${phaseColors[currentPhase.label]} ${
                  isWarning ? "animate-pulse text-error" : ""
                }`}
                style={
                  {
                    "--value": progressValue,
                    "--size": "12rem",
                    "--thickness": "0.75rem",
                  } as React.CSSProperties
                }
                role="progressbar"
              >
                <span
                  className={`text-5xl font-mono font-bold ${
                    isWarning ? "text-error" : ""
                  }`}
                >
                  {formatTime(timeRemaining)}
                </span>
              </div>

              {/* Paused Indicator */}
              {timerState.isPaused && (
                <div className="badge badge-warning gap-2 mt-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  PAUSED
                </div>
              )}
            </>
          )}

          {/* Controls */}
          {!isManualPhase && (
            <div className="flex flex-wrap gap-2 justify-center mt-6">
              {/* Pause/Resume */}
              {timerState.isPaused ? (
                <button className="btn btn-success" onClick={resumeTimer}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  Resume
                </button>
              ) : (
                <button className="btn btn-warning" onClick={pauseTimer}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  Pause
                </button>
              )}

              {/* Restart Phase */}
              <button className="btn btn-outline" onClick={restartPhase}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                Restart
              </button>

              {/* Skip Phase */}
              <button className="btn btn-outline" onClick={skipPhase}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 5l7 7-7 7M5 5l7 7-7 7"
                  />
                </svg>
                Skip
              </button>
            </div>
          )}

          {/* End Early */}
          <div className="divider"></div>
          <button className="btn btn-error btn-outline btn-sm" onClick={endTimer}>
            End Session
          </button>
        </div>
      </div>

      {/* Coach Notes Button */}
      <button
        className="btn btn-ghost btn-sm gap-2"
        onClick={() => setShowDrawer(true)}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        Coach Notes & Settings
      </button>

      {/* Coach Notes Drawer */}
      <CoachNotesDrawer
        isOpen={showDrawer}
        onClose={() => setShowDrawer(false)}
        notes={coachNotes}
        taskName={timerState.presetName}
      />
    </div>
  );
}
