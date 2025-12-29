## PRD: TOEFL Practice Timer (React + DaisyUI, No Backend)

### 1) Summary

A **tool-first, phase-based** TOEFL timer app that matches real test timing (prep + speak, read + write, etc.), helps users run routines, and logs practice—**with zero backend**. Data persists using **localStorage** (and optionally sessionStorage for “current session”).

**UI rule:** Use **DaisyUI theme + DaisyUI components** (no custom component styling built from Tailwind).

---

### 2) Goals

- Accurate phase timing with automatic transitions
- Fast “2 taps to start” UX for common TOEFL tasks
- Practice consistency via routines + streaks
- Lightweight logging + stats
- Offline-first, no account, no backend

### Non-goals

- Storing actual TOEFL passages/questions
- Cloud sync / multi-device sync
- Automated scoring or speech-to-text grading

---

### 3) Target Users

- TOEFL self-study learners practicing timed tasks daily
- Tutors running timed drills with students
- Users who want structure and habit tracking without complexity

---

### 4) Core User Flows

1. **Quick Start Speaking 1**

   - Home → “Speaking 1” → Prep timer → auto to Speak → finish → Save log

2. **Writing Integrated**

   - Home → “Integrated Writing” → Reading → Writing → finish → Save log

3. **Routine**

   - Home → “Speaking Sprint” routine → task sequence with breaks → save one combined session log (or per-task logs)

---

### 5) Functional Requirements (MVP)

#### 5.1 Preset Task Library (Phase-based)

Each TOEFL task preset is defined as a list of phases.

Examples:

- **Speaking Task 1**: Prep 15s → Speak 45s
- **Speaking Task 2**: Prep 30s → Speak 60s
- **Integrated Writing**: Read 3:00 → Write 20:00
  _(Option: include “Listen” as a manual phase if user wants to simulate full integrated flow.)_

**Acceptance criteria**

- Presets show phase chips (badges) and total time.
- User can start a preset in ≤2 taps.

---

#### 5.2 Phase Timer Engine

**Must**

- Countdown per phase
- Auto-advance to next phase
- Pause / Resume
- Restart phase
- Skip phase
- End early
- Sound/vibration cues (optional toggle)

**Accuracy**

- Timer must be **timestamp-based** to reduce drift (compute remaining from `endAt - now` rather than trusting intervals).

**Acceptance criteria**

- Phase transitions always occur at the correct boundary.
- App survives tab backgrounding reasonably (time continues correctly when user returns).

---

#### 5.3 Session Logging

After task ends, show a “Save Session” modal:

- Difficulty (1–5)
- Confidence (1–5)
- Notes (optional)
- Save / Discard

**Acceptance criteria**

- Saving adds a record to History.
- Discard returns to Home without saving.

---

#### 5.4 History (Local)

- List past sessions by date/time
- Filter by task type (Speaking/Writing)
- Tap session to view details: phase durations, notes, ratings

---

### 6) “Extra Helpful” Features (No Backend, High Value)

#### 6.1 Routines

Prebuilt routines (editable later):

- Speaking Sprint (e.g., S1 → break → S2 → break → S1)
- Writing Day (Integrated + Discussion)

**Acceptance criteria**

- Routine runs phases seamlessly, including break phases.
- User can quit routine anytime.

#### 6.2 Coach Notes Drawer

Per-task guidance inside a drawer on Timer screen:

- Simple structure reminders (speaking response format, integrated writing mapping)
- “Common mistakes” checklist

#### 6.3 Stats Dashboard (Lightweight)

Computed from local logs:

- Minutes practiced this week
- Attempts per task
- Confidence trend (simple line chart)
- Streak (days with ≥1 session)

---

### 7) Storage Requirements (No Backend)

#### 7.1 localStorage (Persistent)

Use localStorage for:

- `settings`
- `historySessions`
- `customPresets` (optional later)
- `routines` (optional later)

#### 7.2 sessionStorage (Ephemeral)

Use sessionStorage for:

- `activeTimerState` (current preset + phase index + endAt + paused state)
  So a refresh doesn’t kill the current run (within the same browser session).

**Data limits note**

- Keep payloads small (avoid large audio blobs since there’s no backend). If audio recording is included, store only metadata or allow download, but do not rely on localStorage for blobs.

---

### 8) UI Requirements (DaisyUI Theme + Components)

**Theme**

- Default theme: `corporate`
- Theme switcher: Daisy `select`
- Persist theme in localStorage

**Components (must use Daisy classes)**

- `navbar` for app header
- `tabs` for Speaking/Writing/Routines
- `card` for preset tiles + timer panel
- `btn` for controls
- `modal` for Save Session
- `drawer` for Coach Notes + Settings
- `stats` for dashboard
- `table` for history
- `toast` for phase transitions (optional)
- `progress` or `radial-progress` for visual countdown

**Acceptance criteria**

- No custom-styled buttons/cards built manually; use Daisy component classes.
- Tailwind utilities allowed for spacing/layout only (grid/flex/gap/padding).

---

### 9) Screens

1. **Home**

   - Quick start buttons (most used presets)
   - Continue active session (if any in sessionStorage)
   - Stats summary (Daisy `stats`)

2. **Library**

   - Tabs: Speaking | Writing | Routines
   - Preset cards with badges per phase + total time

3. **Timer**

   - Big timer (card)
   - Phase label (badge)
   - Progress indicator (radial-progress)
   - Control buttons: pause/resume, restart phase, skip, end
   - Drawer: Coach Notes + toggles (sound, 5s warning)

4. **History**

   - Table list of sessions
   - Filter controls
   - Session detail modal/page

5. **Stats**

   - Practice minutes / streak
   - Attempts per task
   - Confidence trend

---

### 10) Data Model (Local)

```ts
type Phase = {
  id: string;
  label: "Read" | "Listen" | "Prep" | "Speak" | "Write" | "Break";
  durationSec?: number; // undefined = manual phase
};

type Preset = {
  id: string;
  name: string;
  category: "Speaking" | "Writing";
  phases: Phase[];
  coachNotes?: string[];
};

type SessionLog = {
  id: string;
  presetId: string;
  presetName: string;
  startedAt: string; // ISO
  endedAt: string; // ISO
  phaseResults: {
    phaseId: string;
    label: string;
    plannedSec?: number;
    actualSec: number;
  }[];
  difficulty?: number; // 1-5
  confidence?: number; // 1-5
  notes?: string;
};

type Settings = {
  theme: string; // daisy theme name
  soundsEnabled: boolean;
  fiveSecondWarning: boolean;
};
```

---

### 11) Acceptance Criteria (MVP)

- ✅ DaisyUI theme applied and selectable; persists in localStorage
- ✅ Preset library covers key TOEFL tasks with multi-phase timing
- ✅ Timer auto-advances phases with drift-resistant logic
- ✅ Pause/resume/restart/skip/end work correctly
- ✅ Session saved locally and visible in History
- ✅ Stats compute from local history (minutes + streak at minimum)
- ✅ No backend usage anywhere

---

### 12) Future Enhancements (Still No Backend)

- Custom presets editor (user-defined phases)
- Export/import logs (JSON download/upload)
- Calendar heatmap streak view
- Optional recording with “download recording” (don’t store large blobs in localStorage)
