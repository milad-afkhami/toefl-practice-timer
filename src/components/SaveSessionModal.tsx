import { useState } from "react";
import { useTimer } from "../context/TimerContext";

export function SaveSessionModal() {
  const { pendingSession, saveSession, discardSession } = useTimer();
  const [difficulty, setDifficulty] = useState<number>(3);
  const [confidence, setConfidence] = useState<number>(3);
  const [notes, setNotes] = useState("");

  if (!pendingSession) return null;

  const handleSave = () => {
    saveSession(difficulty, confidence, notes || undefined);
    setDifficulty(3);
    setConfidence(3);
    setNotes("");
  };

  const handleDiscard = () => {
    discardSession();
    setDifficulty(3);
    setConfidence(3);
    setNotes("");
  };

  const totalTime = pendingSession.phaseResults.reduce(
    (acc, pr) => acc + pr.actualSec,
    0
  );

  return (
    <dialog className="modal modal-open">
      <div className="modal-box">
        <h3 className="font-bold text-lg">Save Practice Session</h3>

        <div className="py-4 space-y-4">
          {/* Session Summary */}
          <div className="bg-base-200 p-4 rounded-lg">
            <p className="font-semibold">{pendingSession.presetName}</p>
            <p className="text-sm opacity-70">
              {pendingSession.phaseResults.length} phase(s) •{" "}
              {Math.floor(totalTime / 60)}m {totalTime % 60}s total
            </p>
          </div>

          {/* Difficulty Rating */}
          <div className="form-control">
            <label className="label">
              <span className="label-text">How difficult was this?</span>
              <span className="label-text-alt">{difficulty}/5</span>
            </label>
            <div className="rating rating-lg gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <input
                  key={value}
                  type="radio"
                  name="difficulty"
                  className="mask mask-star-2 bg-orange-400"
                  checked={difficulty === value}
                  onChange={() => setDifficulty(value)}
                />
              ))}
            </div>
          </div>

          {/* Confidence Rating */}
          <div className="form-control">
            <label className="label">
              <span className="label-text">How confident do you feel?</span>
              <span className="label-text-alt">{confidence}/5</span>
            </label>
            <div className="rating rating-lg gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <input
                  key={value}
                  type="radio"
                  name="confidence"
                  className="mask mask-star-2 bg-green-400"
                  checked={confidence === value}
                  onChange={() => setConfidence(value)}
                />
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="form-control">
            <label className="label">
              <span className="label-text">Notes (optional)</span>
            </label>
            <textarea
              className="textarea textarea-bordered h-24"
              placeholder="How did it go? What can you improve?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        <div className="modal-action">
          <button className="btn btn-ghost" onClick={handleDiscard}>
            Discard
          </button>
          <button className="btn btn-primary" onClick={handleSave}>
            Save Session
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button onClick={handleDiscard}>close</button>
      </form>
    </dialog>
  );
}
