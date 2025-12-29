import { useSettings } from "../context/SettingsContext";

interface CoachNotesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  notes: string[];
  taskName: string;
}

export function CoachNotesDrawer({ isOpen, onClose, notes, taskName }: CoachNotesDrawerProps) {
  const { settings, updateSettings } = useSettings();

  if (!isOpen) return null;

  return (
    <div className="drawer drawer-end">
      <input
        id="coach-drawer"
        type="checkbox"
        className="drawer-toggle"
        checked={isOpen}
        onChange={onClose}
      />
      <div className="drawer-side z-50">
        <label htmlFor="coach-drawer" className="drawer-overlay" onClick={onClose}></label>
        <div className="menu bg-base-200 text-base-content min-h-full w-80 p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-lg">Coach Notes</h3>
            <button className="btn btn-sm btn-circle btn-ghost" onClick={onClose}>
              ✕
            </button>
          </div>

          <div className="divider">{taskName}</div>

          {notes.length > 0 ? (
            <ul className="space-y-3">
              {notes.map((note, index) => (
                <li key={index} className="flex gap-2">
                  <span className="text-primary">•</span>
                  <span className="text-sm">{note}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm opacity-70">No coach notes available for this task.</p>
          )}

          <div className="divider">Settings</div>

          <div className="form-control">
            <label className="label cursor-pointer">
              <span className="label-text">Sound Effects</span>
              <input
                type="checkbox"
                className="toggle toggle-primary"
                checked={settings.soundsEnabled}
                onChange={(e) => updateSettings({ soundsEnabled: e.target.checked })}
              />
            </label>
          </div>

          <div className="form-control">
            <label className="label cursor-pointer">
              <span className="label-text">5-Second Warning</span>
              <input
                type="checkbox"
                className="toggle toggle-primary"
                checked={settings.fiveSecondWarning}
                onChange={(e) => updateSettings({ fiveSecondWarning: e.target.checked })}
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
