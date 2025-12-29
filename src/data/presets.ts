import type { Preset } from "../types";

// Duration for the "Begin Speaking" transition (in seconds)
// This mimics the real TOEFL exam beep + "Begin speaking now" message
const BEGIN_SPEAKING_DURATION = 2;

export const PRESETS: Preset[] = [
  // Speaking Tasks
  {
    id: "speaking-1",
    name: "Speaking Task 1",
    category: "Speaking",
    phases: [
      { id: "s1-prep", label: "Prep", durationSec: 15 },
      { id: "s1-begin", label: "BeginSpeaking", durationSec: BEGIN_SPEAKING_DURATION },
      { id: "s1-speak", label: "Speak", durationSec: 45 },
    ],
    coachNotes: [
      "Structure: State opinion → Give reason → Provide example → Conclude",
      "Use transition words: First, Moreover, For instance, Therefore",
      "Common mistakes: Speaking too fast, not using the full time, going off-topic",
      "Tip: Practice the 'OREO' method - Opinion, Reason, Example, Opinion restate",
    ],
  },
  {
    id: "speaking-2",
    name: "Speaking Task 2",
    category: "Speaking",
    phases: [
      { id: "s2-read", label: "Read", durationSec: 45 }, // Campus announcement reading
      { id: "s2-listen", label: "Listen" }, // Manual - conversation about announcement
      { id: "s2-prep", label: "Prep", durationSec: 30 },
      { id: "s2-begin", label: "BeginSpeaking", durationSec: BEGIN_SPEAKING_DURATION },
      { id: "s2-speak", label: "Speak", durationSec: 60 },
    ],
    coachNotes: [
      "Reading (45s): Campus announcement - note the main change/proposal",
      "Listening: Conversation - note speaker's opinion + 2 reasons",
      "Structure: Summarize the reading → Explain the speaker's opinion → Give reasons",
      "Common mistakes: Spending too much time on reading summary, missing speaker's reasons",
    ],
  },
  {
    id: "speaking-3",
    name: "Speaking Task 3",
    category: "Speaking",
    phases: [
      { id: "s3-read", label: "Read", durationSec: 45 }, // Academic concept reading
      { id: "s3-listen", label: "Listen" }, // Manual - lecture with example
      { id: "s3-prep", label: "Prep", durationSec: 30 },
      { id: "s3-begin", label: "BeginSpeaking", durationSec: BEGIN_SPEAKING_DURATION },
      { id: "s3-speak", label: "Speak", durationSec: 60 },
    ],
    coachNotes: [
      "Reading (45s): Academic concept - note the definition and key features",
      "Listening: Lecture with example - note how it illustrates the concept",
      "Structure: Define concept from reading → Explain lecture example → Show connection",
      "Common mistakes: Not clearly connecting example to definition",
    ],
  },
  {
    id: "speaking-4",
    name: "Speaking Task 4",
    category: "Speaking",
    phases: [
      { id: "s4-listen", label: "Listen" }, // Manual - academic lecture (no reading for this task)
      { id: "s4-prep", label: "Prep", durationSec: 20 },
      { id: "s4-begin", label: "BeginSpeaking", durationSec: BEGIN_SPEAKING_DURATION },
      { id: "s4-speak", label: "Speak", durationSec: 60 },
    ],
    coachNotes: [
      "Listening only - no reading for this task",
      "Structure: State main topic → Explain point 1 with example → Explain point 2 with example",
      "Listen for: main concept, two sub-points/examples",
      "Common mistakes: Missing the organization of the lecture, not noting specific examples",
    ],
  },
  // Writing Tasks
  {
    id: "integrated-writing",
    name: "Integrated Writing",
    category: "Writing",
    phases: [
      { id: "iw-read", label: "Read", durationSec: 180 }, // 3 minutes
      { id: "iw-listen", label: "Listen" }, // manual - user controls when done
      { id: "iw-write", label: "Write", durationSec: 1200 }, // 20 minutes
    ],
    coachNotes: [
      "Reading: Identify main argument + 3 supporting points",
      "Listening: Note how lecturer challenges/supports each reading point",
      "Structure: Intro → Point 1 contrast → Point 2 contrast → Point 3 contrast",
      "Word count goal: 150-225 words",
      "Common mistakes: Including your own opinion, not showing clear contrast",
    ],
  },
  {
    id: "academic-discussion",
    name: "Academic Discussion",
    category: "Writing",
    phases: [
      { id: "ad-read", label: "Read", durationSec: 60 }, // 1 minute to read prompt
      { id: "ad-write", label: "Write", durationSec: 600 }, // 10 minutes
    ],
    coachNotes: [
      "Read the professor's question and both student responses carefully",
      "Structure: State your position → Add NEW point → Support with example/reason",
      "Don't just repeat what students said - ADD to the discussion",
      "Word count goal: 100+ words",
      "Common mistakes: Repeating other students' points, not being specific enough",
    ],
  },
  // Quick Practice Variants
  {
    id: "speaking-1-extended",
    name: "Speaking 1 (Extended Prep)",
    category: "Speaking",
    phases: [
      { id: "s1e-prep", label: "Prep", durationSec: 30 },
      { id: "s1e-begin", label: "BeginSpeaking", durationSec: BEGIN_SPEAKING_DURATION },
      { id: "s1e-speak", label: "Speak", durationSec: 45 },
    ],
    coachNotes: [
      "Extended prep time for beginners",
      "Use extra time to outline your response",
      "Goal: Work toward standard 15-second prep",
    ],
  },
  {
    id: "speaking-rapid",
    name: "Rapid Speaking Drill",
    category: "Speaking",
    phases: [
      { id: "sr-prep", label: "Prep", durationSec: 10 },
      { id: "sr-begin", label: "BeginSpeaking", durationSec: BEGIN_SPEAKING_DURATION },
      { id: "sr-speak", label: "Speak", durationSec: 45 },
    ],
    coachNotes: [
      "Advanced drill: Less prep time forces quicker thinking",
      "Focus on automatic response structure",
      "Great for building confidence and fluency",
    ],
  },
];

export const getPresetById = (id: string): Preset | undefined => {
  return PRESETS.find((p) => p.id === id);
};

export const getPresetsByCategory = (category: "Speaking" | "Writing"): Preset[] => {
  return PRESETS.filter((p) => p.category === category);
};

export const getTotalDuration = (preset: Preset): number => {
  return preset.phases.reduce((acc, phase) => acc + (phase.durationSec || 0), 0);
};

export const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  if (secs === 0) return `${mins}m`;
  return `${mins}m ${secs}s`;
};
