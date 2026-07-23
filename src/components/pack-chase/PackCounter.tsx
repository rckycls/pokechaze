import { useEffect, useRef, useState } from "react";
import { Dices, Minus, Plus } from "lucide-react";

type Props = {
  packsOpened: number;
  packGoal: number | null;
  onRandomize: () => void;
  onAdd: () => void;
  onUndo: () => void;
};

export function PackCounter({ packsOpened, packGoal, onRandomize, onAdd, onUndo }: Props) {
  const remaining = packGoal === null ? null : Math.max(0, packGoal - packsOpened);
  const progress = packGoal ? Math.round((packsOpened / packGoal) * 100) : 0;
  const [isRolling, setIsRolling] = useState(false);
  const [rollPreview, setRollPreview] = useState<number | null>(null);
  const intervalRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  function randomPreviewNumber() {
    return 10 + Math.floor(Math.random() * 31);
  }

  function handleRandomize() {
    if (isRolling || packsOpened > 0) return;
    setIsRolling(true);
    setRollPreview(randomPreviewNumber());
    intervalRef.current = window.setInterval(() => setRollPreview(randomPreviewNumber()), 60);
    timeoutRef.current = window.setTimeout(() => {
      if (intervalRef.current !== null) window.clearInterval(intervalRef.current);
      intervalRef.current = null;
      setIsRolling(false);
      setRollPreview(null);
      onRandomize();
    }, 850);
  }

  return (
    <div className={isRolling ? "pack-counter pack-counter-rolling" : "pack-counter"}>
      <span>Pack target</span>
      <strong className={isRolling ? "pack-total rolling-number" : "pack-total"}>
        {packsOpened}
        {isRolling ? <small> / {rollPreview ?? "??"}</small> : packGoal ? <small> / {packGoal}</small> : null}
      </strong>
      <div className="pack-status">
        {isRolling ? (
          <p className="counter-note rolling-note">Rolling pack target...</p>
        ) : packGoal ? (
          <>
          <div className="pack-progress" aria-label={`${progress}% of pack target opened`}>
            <span style={{ width: `${progress}%` }} />
          </div>
          <p className="counter-note">{remaining === 0 ? "Target pack reached" : `${remaining} packs remaining max`}</p>
          </>
        ) : (
          <p className="counter-note">Click randomize to roll a 10-40 pack target.</p>
        )}
      </div>
      <div className="counter-actions">
        <button className="secondary-button" type="button" onClick={handleRandomize} disabled={isRolling || packsOpened > 0}>
          <Dices size={18} />
          {isRolling ? "Rolling..." : "Randomize Pack Target"}
        </button>
        <button className="secondary-button" type="button" onClick={onUndo} disabled={packsOpened === 0}>
          <Minus size={18} />
          Undo
        </button>
        <button className="primary-button" type="button" onClick={onAdd} disabled={isRolling || packGoal === null || packsOpened >= packGoal}>
          <Plus size={18} />
          Open Pack
        </button>
      </div>
    </div>
  );
}
