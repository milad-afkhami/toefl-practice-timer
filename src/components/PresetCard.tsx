import type { Preset } from "../types";
import { getTotalDuration, formatDuration } from "../data/presets";

interface PresetCardProps {
  preset: Preset;
  onStart: (preset: Preset) => void;
  compact?: boolean;
}

const phaseColors: Record<string, string> = {
  Read: "badge-info",
  Listen: "badge-secondary",
  Prep: "badge-warning",
  Speak: "badge-primary",
  Write: "badge-accent",
  Break: "badge-neutral",
};

export function PresetCard({ preset, onStart, compact = false }: PresetCardProps) {
  const totalDuration = getTotalDuration(preset);

  // Filter out BeginSpeaking transition phase from display
  const displayPhases = preset.phases.filter(p => p.label !== "BeginSpeaking");

  if (compact) {
    return (
      <button
        onClick={() => onStart(preset)}
        className="btn btn-outline btn-lg flex-col h-auto py-4 gap-2"
      >
        <span className="font-semibold">{preset.name}</span>
        <div className="flex gap-1 flex-wrap justify-center">
          {displayPhases.map((phase) => (
            <span
              key={phase.id}
              className={`badge badge-sm ${phaseColors[phase.label] || "badge-ghost"}`}
            >
              {phase.label} {phase.durationSec ? formatDuration(phase.durationSec) : "∞"}
            </span>
          ))}
        </div>
      </button>
    );
  }

  return (
    <div className="card bg-base-100 shadow-md hover:shadow-lg transition-shadow">
      <div className="card-body">
        <h3 className="card-title">
          {preset.name}
          <span className={`badge ${preset.category === "Speaking" ? "badge-primary" : "badge-accent"}`}>
            {preset.category}
          </span>
        </h3>

        <div className="flex flex-wrap gap-2 my-2">
          {displayPhases.map((phase) => (
            <span
              key={phase.id}
              className={`badge ${phaseColors[phase.label] || "badge-ghost"}`}
            >
              {phase.label} {phase.durationSec ? formatDuration(phase.durationSec) : "Manual"}
            </span>
          ))}
        </div>

        <div className="flex items-center justify-between mt-2">
          <span className="text-sm opacity-70">
            Total: {totalDuration > 0 ? formatDuration(totalDuration) : "Variable"}
          </span>
          <button
            onClick={() => onStart(preset)}
            className="btn btn-primary btn-sm"
          >
            Start
          </button>
        </div>
      </div>
    </div>
  );
}
