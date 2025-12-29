import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";
import { v4 as uuidv4 } from "uuid";
import type { ActiveTimerState, Preset, SessionLog, PhaseResult } from "../types";
import { useSessionStorage } from "../hooks/useSessionStorage";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useUser } from "./UserContext";

interface TimerContextType {
  // State
  timerState: ActiveTimerState | null;
  timeRemaining: number | null;
  isActive: boolean;

  // Actions
  startTimer: (preset: Preset) => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  skipPhase: () => void;
  restartPhase: () => void;
  endTimer: () => void;
  advanceManualPhase: () => void;

  // Session completion
  pendingSession: Omit<SessionLog, "difficulty" | "confidence" | "notes"> | null;
  saveSession: (difficulty?: number, confidence?: number, notes?: string) => void;
  discardSession: () => void;

  // History
  sessions: SessionLog[];
}

const TimerContext = createContext<TimerContextType | undefined>(undefined);

const TIMER_STATE_KEY = "activeTimerState";
const SESSIONS_KEY = "historySessions";

export function TimerProvider({ children }: { children: React.ReactNode }) {
  const { currentUser } = useUser();
  const [timerState, setTimerState, clearTimerState] = useSessionStorage<ActiveTimerState | null>(
    TIMER_STATE_KEY,
    null
  );
  const [sessions, setSessions] = useLocalStorage<SessionLog[]>(SESSIONS_KEY, []);
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [pendingSession, setPendingSession] = useState<Omit<SessionLog, "difficulty" | "confidence" | "notes"> | null>(null);

  const intervalRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize audio for notifications
  useEffect(() => {
    // Create audio context for beep sounds
    audioRef.current = new Audio();
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Play beep sound
  const playBeep = useCallback((frequency: number = 800, duration: number = 200) => {
    try {
      const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = frequency;
      oscillator.type = "sine";

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration / 1000);
    } catch {
      // Audio not supported
    }
  }, []);

  // Play TOEFL-style "begin speaking" beep - distinctive two-tone beep
  const playBeginSpeakingBeep = useCallback(() => {
    try {
      const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();

      // First beep - higher pitch
      const osc1 = audioContext.createOscillator();
      const gain1 = audioContext.createGain();
      osc1.connect(gain1);
      gain1.connect(audioContext.destination);
      osc1.frequency.value = 880; // A5
      osc1.type = "sine";
      gain1.gain.setValueAtTime(0.4, audioContext.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
      osc1.start(audioContext.currentTime);
      osc1.stop(audioContext.currentTime + 0.15);

      // Second beep - same pitch, slightly delayed (classic TOEFL double-beep)
      const osc2 = audioContext.createOscillator();
      const gain2 = audioContext.createGain();
      osc2.connect(gain2);
      gain2.connect(audioContext.destination);
      osc2.frequency.value = 880; // A5
      osc2.type = "sine";
      gain2.gain.setValueAtTime(0.4, audioContext.currentTime + 0.2);
      gain2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      osc2.start(audioContext.currentTime + 0.2);
      osc2.stop(audioContext.currentTime + 0.5);
    } catch {
      // Audio not supported
    }
  }, []);

  // Calculate time remaining based on timestamp (drift-resistant)
  const calculateTimeRemaining = useCallback((state: ActiveTimerState): number | null => {
    if (!state) return null;

    const currentPhase = state.phases[state.currentPhaseIndex];
    if (!currentPhase) return null;

    // Manual phase - no countdown
    if (currentPhase.durationSec === undefined) return null;

    if (state.isPaused) {
      return state.pausedTimeRemaining;
    }

    if (state.phaseEndAt === null) return null;

    const now = Date.now();
    const remaining = Math.max(0, Math.ceil((state.phaseEndAt - now) / 1000));
    return remaining;
  }, []);

  // Advance to next phase
  const advancePhase = useCallback(() => {
    if (!timerState) return;

    const currentPhase = timerState.phases[timerState.currentPhaseIndex];
    const now = Date.now();
    const actualSec = Math.round((now - timerState.phaseStartTime) / 1000);

    // Record phase result
    const phaseResult: PhaseResult = {
      phaseId: currentPhase.id,
      label: currentPhase.label,
      plannedSec: currentPhase.durationSec,
      actualSec,
    };

    const nextIndex = timerState.currentPhaseIndex + 1;

    if (nextIndex >= timerState.phases.length) {
      // Timer complete - prepare session for saving
      const completedSession: Omit<SessionLog, "difficulty" | "confidence" | "notes"> = {
        id: uuidv4(),
        presetId: timerState.presetId,
        presetName: timerState.presetName,
        category: timerState.category,
        startedAt: timerState.startedAt,
        endedAt: new Date().toISOString(),
        phaseResults: [...timerState.phaseResults, phaseResult],
        userId: currentUser?.id,
      };

      setPendingSession(completedSession);
      clearTimerState();
      playBeep(1000, 500); // Completion sound
      return;
    }

    // Move to next phase
    const nextPhase = timerState.phases[nextIndex];
    const phaseEndAt = nextPhase.durationSec !== undefined
      ? now + nextPhase.durationSec * 1000
      : null;

    setTimerState({
      ...timerState,
      currentPhaseIndex: nextIndex,
      phaseEndAt,
      isPaused: false,
      pausedTimeRemaining: null,
      phaseStartTime: now,
      phaseResults: [...timerState.phaseResults, phaseResult],
    });

    // Play special TOEFL-style beep for BeginSpeaking phase
    if (nextPhase.label === "BeginSpeaking") {
      playBeginSpeakingBeep();
    } else {
      playBeep(600, 300); // Normal phase transition sound
    }
  }, [timerState, setTimerState, clearTimerState, playBeep, playBeginSpeakingBeep, currentUser]);

  // Timer tick - drift-resistant using timestamps
  useEffect(() => {
    if (!timerState || timerState.isPaused) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const currentPhase = timerState.phases[timerState.currentPhaseIndex];

    // Manual phase - no automatic countdown
    if (currentPhase?.durationSec === undefined) {
      setTimeRemaining(null);
      return;
    }

    const tick = () => {
      const remaining = calculateTimeRemaining(timerState);
      setTimeRemaining(remaining);

      if (remaining !== null && remaining <= 0) {
        advancePhase();
      }
    };

    tick(); // Initial tick
    intervalRef.current = window.setInterval(tick, 100); // Check frequently for accuracy

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [timerState, calculateTimeRemaining, advancePhase]);

  // Start timer with a preset
  const startTimer = useCallback((preset: Preset) => {
    const now = Date.now();
    const firstPhase = preset.phases[0];
    const phaseEndAt = firstPhase.durationSec !== undefined
      ? now + firstPhase.durationSec * 1000
      : null;

    const newState: ActiveTimerState = {
      presetId: preset.id,
      presetName: preset.name,
      category: preset.category,
      phases: preset.phases,
      currentPhaseIndex: 0,
      phaseEndAt,
      isPaused: false,
      pausedTimeRemaining: null,
      startedAt: new Date().toISOString(),
      phaseResults: [],
      phaseStartTime: now,
    };

    setTimerState(newState);
    setPendingSession(null);
    playBeep(400, 200); // Start sound
  }, [setTimerState, playBeep]);

  // Pause timer
  const pauseTimer = useCallback(() => {
    if (!timerState || timerState.isPaused) return;

    const remaining = calculateTimeRemaining(timerState);

    setTimerState({
      ...timerState,
      isPaused: true,
      pausedTimeRemaining: remaining,
      phaseEndAt: null,
    });
  }, [timerState, setTimerState, calculateTimeRemaining]);

  // Resume timer
  const resumeTimer = useCallback(() => {
    if (!timerState || !timerState.isPaused) return;

    const remaining = timerState.pausedTimeRemaining;
    if (remaining === null) {
      // Manual phase - just unpause
      setTimerState({
        ...timerState,
        isPaused: false,
      });
      return;
    }

    const now = Date.now();
    setTimerState({
      ...timerState,
      isPaused: false,
      pausedTimeRemaining: null,
      phaseEndAt: now + remaining * 1000,
    });
  }, [timerState, setTimerState]);

  // Skip current phase
  const skipPhase = useCallback(() => {
    if (!timerState) return;
    advancePhase();
  }, [timerState, advancePhase]);

  // Restart current phase
  const restartPhase = useCallback(() => {
    if (!timerState) return;

    const currentPhase = timerState.phases[timerState.currentPhaseIndex];
    const now = Date.now();
    const phaseEndAt = currentPhase.durationSec !== undefined
      ? now + currentPhase.durationSec * 1000
      : null;

    setTimerState({
      ...timerState,
      phaseEndAt,
      isPaused: false,
      pausedTimeRemaining: null,
      phaseStartTime: now,
    });
  }, [timerState, setTimerState]);

  // End timer early
  const endTimer = useCallback(() => {
    if (!timerState) return;

    const currentPhase = timerState.phases[timerState.currentPhaseIndex];
    const now = Date.now();
    const actualSec = Math.round((now - timerState.phaseStartTime) / 1000);

    // Record current phase
    const phaseResult: PhaseResult = {
      phaseId: currentPhase.id,
      label: currentPhase.label,
      plannedSec: currentPhase.durationSec,
      actualSec,
    };

    const completedSession: Omit<SessionLog, "difficulty" | "confidence" | "notes"> = {
      id: uuidv4(),
      presetId: timerState.presetId,
      presetName: timerState.presetName,
      category: timerState.category,
      startedAt: timerState.startedAt,
      endedAt: new Date().toISOString(),
      phaseResults: [...timerState.phaseResults, phaseResult],
      userId: currentUser?.id,
    };

    setPendingSession(completedSession);
    clearTimerState();
  }, [timerState, clearTimerState, currentUser]);

  // Advance manual phase (user clicks to continue)
  const advanceManualPhase = useCallback(() => {
    if (!timerState) return;

    const currentPhase = timerState.phases[timerState.currentPhaseIndex];
    if (currentPhase.durationSec !== undefined) return; // Not a manual phase

    advancePhase();
  }, [timerState, advancePhase]);

  // Save completed session
  const saveSession = useCallback((difficulty?: number, confidence?: number, notes?: string) => {
    if (!pendingSession) return;

    const session: SessionLog = {
      ...pendingSession,
      difficulty,
      confidence,
      notes,
    };

    setSessions((prev) => [session, ...prev]);
    setPendingSession(null);
  }, [pendingSession, setSessions]);

  // Discard session without saving
  const discardSession = useCallback(() => {
    setPendingSession(null);
  }, []);

  const isActive = timerState !== null;

  return (
    <TimerContext.Provider
      value={{
        timerState,
        timeRemaining,
        isActive,
        startTimer,
        pauseTimer,
        resumeTimer,
        skipPhase,
        restartPhase,
        endTimer,
        advanceManualPhase,
        pendingSession,
        saveSession,
        discardSession,
        sessions,
      }}
    >
      {children}
    </TimerContext.Provider>
  );
}

export function useTimer() {
  const context = useContext(TimerContext);
  if (context === undefined) {
    throw new Error("useTimer must be used within a TimerProvider");
  }
  return context;
}
