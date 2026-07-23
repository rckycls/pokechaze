import { useEffect, useState } from "react";
import { elapsedFromTimestamps } from "../utils/time";

export function useTimer(startedAt: number | null, completedAt: number | null, active: boolean) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (!active || completedAt) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [active, completedAt]);

  return elapsedFromTimestamps(startedAt, completedAt, now);
}
