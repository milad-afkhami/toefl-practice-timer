import type { Routine } from "../types";

export const ROUTINES: Routine[] = [
  {
    id: "speaking-sprint",
    name: "Speaking Sprint",
    description: "Quick practice of Speaking Tasks 1 & 2 with breaks",
    presetIds: ["speaking-1", "break-60", "speaking-2", "break-60", "speaking-1"],
  },
  {
    id: "speaking-full",
    name: "Full Speaking Practice",
    description: "All four speaking tasks with breaks",
    presetIds: [
      "speaking-1",
      "break-90",
      "speaking-2",
      "break-90",
      "speaking-3",
      "break-90",
      "speaking-4",
    ],
  },
  {
    id: "writing-day",
    name: "Writing Day",
    description: "Both writing tasks: Integrated + Academic Discussion",
    presetIds: ["integrated-writing", "break-300", "academic-discussion"],
  },
  {
    id: "quick-warmup",
    name: "Quick Warmup",
    description: "Two rapid Speaking Task 1 drills",
    presetIds: ["speaking-1", "break-30", "speaking-1"],
  },
];

// Break presets (not shown in library, used in routines)
export const BREAK_PRESETS = {
  "break-30": {
    id: "break-30",
    name: "30 Second Break",
    category: "Speaking" as const,
    phases: [{ id: "b30", label: "Break" as const, durationSec: 30 }],
  },
  "break-60": {
    id: "break-60",
    name: "1 Minute Break",
    category: "Speaking" as const,
    phases: [{ id: "b60", label: "Break" as const, durationSec: 60 }],
  },
  "break-90": {
    id: "break-90",
    name: "90 Second Break",
    category: "Speaking" as const,
    phases: [{ id: "b90", label: "Break" as const, durationSec: 90 }],
  },
  "break-300": {
    id: "break-300",
    name: "5 Minute Break",
    category: "Writing" as const,
    phases: [{ id: "b300", label: "Break" as const, durationSec: 300 }],
  },
};

export const getRoutineById = (id: string): Routine | undefined => {
  return ROUTINES.find((r) => r.id === id);
};
