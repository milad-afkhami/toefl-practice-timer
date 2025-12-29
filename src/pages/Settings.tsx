import { useSettings, AVAILABLE_THEMES } from "../context/SettingsContext";

export function Settings() {
  const { settings, updateSettings, setTheme } = useSettings();

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold">Settings</h1>

      {/* Theme Selection */}
      <div className="card bg-base-200 shadow">
        <div className="card-body">
          <h2 className="card-title">Appearance</h2>

          <div className="form-control w-full">
            <label className="label">
              <span className="label-text">Theme</span>
            </label>
            <select
              className="select select-bordered w-full"
              value={settings.theme}
              onChange={(e) => setTheme(e.target.value)}
            >
              {AVAILABLE_THEMES.map((theme) => (
                <option key={theme} value={theme}>
                  {theme.charAt(0).toUpperCase() + theme.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Theme Preview */}
          <div className="mt-4 p-4 rounded-lg bg-base-100">
            <p className="text-sm opacity-70 mb-2">Preview:</p>
            <div className="flex flex-wrap gap-2">
              <button className="btn btn-primary btn-sm">Primary</button>
              <button className="btn btn-secondary btn-sm">Secondary</button>
              <button className="btn btn-accent btn-sm">Accent</button>
              <button className="btn btn-neutral btn-sm">Neutral</button>
            </div>
          </div>
        </div>
      </div>

      {/* Sound Settings */}
      <div className="card bg-base-200 shadow">
        <div className="card-body">
          <h2 className="card-title">Audio</h2>

          <div className="form-control">
            <label className="label cursor-pointer">
              <span className="label-text">Sound Effects</span>
              <input
                type="checkbox"
                className="toggle toggle-primary"
                checked={settings.soundsEnabled}
                onChange={(e) =>
                  updateSettings({ soundsEnabled: e.target.checked })
                }
              />
            </label>
            <p className="text-sm opacity-50 ml-1">
              Play sounds when phases change or timer completes
            </p>
          </div>

          <div className="form-control">
            <label className="label cursor-pointer">
              <span className="label-text">5-Second Warning</span>
              <input
                type="checkbox"
                className="toggle toggle-primary"
                checked={settings.fiveSecondWarning}
                onChange={(e) =>
                  updateSettings({ fiveSecondWarning: e.target.checked })
                }
              />
            </label>
            <p className="text-sm opacity-50 ml-1">
              Visual alert when 5 seconds remain in a phase
            </p>
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="card bg-base-200 shadow">
        <div className="card-body">
          <h2 className="card-title">Data</h2>

          <div className="alert">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              className="stroke-info shrink-0 w-6 h-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <h4 className="font-bold">Local Storage Only</h4>
              <p className="text-sm">
                All your data is stored locally in your browser. No data is sent
                to any server.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 mt-4">
            <button
              className="btn btn-outline"
              onClick={() => {
                const data = {
                  settings: localStorage.getItem("settings"),
                  sessions: localStorage.getItem("historySessions"),
                };
                const blob = new Blob([JSON.stringify(data, null, 2)], {
                  type: "application/json",
                });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `toefl-timer-backup-${new Date().toISOString().split("T")[0]}.json`;
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              Export Data (JSON)
            </button>

            <label className="btn btn-outline">
              Import Data
              <input
                type="file"
                accept=".json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      try {
                        const data = JSON.parse(event.target?.result as string);
                        if (data.settings) {
                          localStorage.setItem("settings", data.settings);
                        }
                        if (data.sessions) {
                          localStorage.setItem("historySessions", data.sessions);
                        }
                        window.location.reload();
                      } catch {
                        alert("Invalid file format");
                      }
                    };
                    reader.readAsText(file);
                  }
                }}
              />
            </label>

            <button
              className="btn btn-error btn-outline"
              onClick={() => {
                if (
                  confirm(
                    "Are you sure you want to clear all data? This cannot be undone."
                  )
                ) {
                  localStorage.clear();
                  sessionStorage.clear();
                  window.location.reload();
                }
              }}
            >
              Clear All Data
            </button>
          </div>
        </div>
      </div>

      {/* About */}
      <div className="card bg-base-200 shadow">
        <div className="card-body">
          <h2 className="card-title">About</h2>
          <p className="text-sm">
            TOEFL Practice Timer helps you prepare for the TOEFL iBT test with
            accurate timing that matches the real test. Practice speaking and
            writing tasks with automatic phase transitions.
          </p>
          <div className="divider"></div>
          <p className="text-xs opacity-50">
            This is a local-only application. No account required. No data
            leaves your device.
          </p>
        </div>
      </div>
    </div>
  );
}
