import { Play, TimerReset } from "lucide-react";
import { useTimer } from "../../hooks/useTimer";
import { formatElapsed } from "../../utils/time";

type Props = {
  startedAt: number | null;
  completedAt: number | null;
  active: boolean;
  onStart: () => void;
  onReset: () => void;
};

export function ChaseTimer({ startedAt, completedAt, active, onStart, onReset }: Props) {
  const running = active && startedAt !== null;
  const elapsed = useTimer(startedAt, completedAt, running);

  return (
    <div className="timer-box">
      <span>Elapsed</span>
      <strong>{formatElapsed(elapsed)}</strong>
      <p className="counter-note timer-note">{startedAt === null ? "Start when the chase begins." : "Timer is running."}</p>
      <div className="timer-actions">
        <button className="primary-button" type="button" onClick={onStart} disabled={startedAt !== null}>
          <Play size={18} />
          Start Timer
        </button>
        <button className="icon-text-button" type="button" onClick={onReset} disabled={startedAt === null}>
          <TimerReset size={18} />
          Reset timer
        </button>
      </div>
    </div>
  );
}
