import type { ChaseSession } from "../state/game-types";
import { formatElapsed } from "./time";

function csvEscape(value: string | number): string {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function historyToCsv(sessions: readonly ChaseSession[]): string {
  const header = ["pokemon", "date", "outcome", "packs_opened", "pack_goal", "duration", "guess_count"];
  const rows = sessions.map((session) => [
    session.pokemonName,
    session.completedAt ?? session.startedAt,
    session.outcome,
    session.packsOpened,
    session.packGoal ?? "",
    formatElapsed(session.elapsedSeconds),
    session.guesses.length
  ]);
  return [header, ...rows].map((row) => row.map(csvEscape).join(",")).join("\n");
}
