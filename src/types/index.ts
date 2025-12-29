export type PhaseLabel = "Read" | "Listen" | "Prep" | "BeginSpeaking" | "Speak" | "Write" | "Break";

// User profiles
export type User = {
  id: string;
  name: string;
  avatar: string; // emoji or initials
};

export const USERS: User[] = [
  { id: "milad", name: "Milad", avatar: "👨‍💻" },
  { id: "melika", name: "Melika", avatar: "👩‍🎓" },
];

export type Phase = {
  id: string;
  label: PhaseLabel;
  durationSec?: number; // undefined = manual phase (user advances)
};

export type PresetCategory = "Speaking" | "Writing";

export type Preset = {
  id: string;
  name: string;
  category: PresetCategory;
  phases: Phase[];
  coachNotes?: string[];
};

export type Routine = {
  id: string;
  name: string;
  description: string;
  presetIds: string[]; // sequence of preset IDs with optional breaks
};

export type PhaseResult = {
  phaseId: string;
  label: string;
  plannedSec?: number;
  actualSec: number;
};

export type SessionLog = {
  id: string;
  presetId: string;
  presetName: string;
  category: PresetCategory;
  startedAt: string; // ISO
  endedAt: string; // ISO
  phaseResults: PhaseResult[];
  difficulty?: number; // 1-5
  confidence?: number; // 1-5
  notes?: string;
  userId?: string; // which user completed this session
};

export type Settings = {
  theme: string; // daisy theme name
  soundsEnabled: boolean;
  fiveSecondWarning: boolean;
};

// Timer state for sessionStorage (survives refresh within session)
export type ActiveTimerState = {
  presetId: string;
  presetName: string;
  category: PresetCategory;
  phases: Phase[];
  currentPhaseIndex: number;
  phaseEndAt: number | null; // timestamp when current phase ends (null if paused or manual)
  isPaused: boolean;
  pausedTimeRemaining: number | null; // remaining seconds when paused
  startedAt: string; // ISO
  phaseResults: PhaseResult[];
  phaseStartTime: number; // timestamp when current phase started
};
