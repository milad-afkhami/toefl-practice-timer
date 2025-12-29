import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTimer } from "../context/TimerContext";
import { PRESETS, getPresetsByCategory } from "../data/presets";
import { ROUTINES } from "../data/routines";
import { PresetCard } from "../components/PresetCard";
import type { Preset } from "../types";

type TabType = "speaking" | "writing" | "routines";

export function Library() {
  const navigate = useNavigate();
  const { startTimer } = useTimer();
  const [activeTab, setActiveTab] = useState<TabType>("speaking");

  const handleStart = (preset: Preset) => {
    startTimer(preset);
    navigate("/timer");
  };

  const speakingPresets = getPresetsByCategory("Speaking");
  const writingPresets = getPresetsByCategory("Writing");

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Task Library</h1>

      {/* Tabs */}
      <div className="tabs tabs-boxed">
        <button
          className={`tab ${activeTab === "speaking" ? "tab-active" : ""}`}
          onClick={() => setActiveTab("speaking")}
        >
          Speaking ({speakingPresets.length})
        </button>
        <button
          className={`tab ${activeTab === "writing" ? "tab-active" : ""}`}
          onClick={() => setActiveTab("writing")}
        >
          Writing ({writingPresets.length})
        </button>
        <button
          className={`tab ${activeTab === "routines" ? "tab-active" : ""}`}
          onClick={() => setActiveTab("routines")}
        >
          Routines ({ROUTINES.length})
        </button>
      </div>

      {/* Content */}
      {activeTab === "speaking" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {speakingPresets.map((preset) => (
            <PresetCard key={preset.id} preset={preset} onStart={handleStart} />
          ))}
        </div>
      )}

      {activeTab === "writing" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {writingPresets.map((preset) => (
            <PresetCard key={preset.id} preset={preset} onStart={handleStart} />
          ))}
        </div>
      )}

      {activeTab === "routines" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ROUTINES.map((routine) => {
            const presetNames = routine.presetIds
              .filter((id) => !id.startsWith("break-"))
              .map((id) => PRESETS.find((p) => p.id === id)?.name || id);

            return (
              <div key={routine.id} className="card bg-base-100 shadow-md">
                <div className="card-body">
                  <h3 className="card-title">{routine.name}</h3>
                  <p className="text-sm opacity-70">{routine.description}</p>

                  <div className="flex flex-wrap gap-2 my-2">
                    {presetNames.map((name, idx) => (
                      <span key={idx} className="badge badge-outline">
                        {name}
                      </span>
                    ))}
                  </div>

                  <div className="card-actions justify-end">
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        // Start first preset in routine
                        const firstPresetId = routine.presetIds.find(
                          (id) => !id.startsWith("break-")
                        );
                        const preset = PRESETS.find((p) => p.id === firstPresetId);
                        if (preset) {
                          handleStart(preset);
                        }
                      }}
                    >
                      Start Routine
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Info Card */}
      <div className="alert alert-info">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          className="stroke-current shrink-0 w-6 h-6"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <div>
          <h4 className="font-bold">About TOEFL Tasks</h4>
          <p className="text-sm">
            Tasks match official TOEFL iBT timing. Speaking Tasks 1-4 test independent
            and integrated speaking skills. Writing includes Integrated Writing and
            Academic Discussion (Writing for an Academic Discussion).
          </p>
        </div>
      </div>
    </div>
  );
}
