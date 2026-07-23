import { Download, Trash2, X } from "lucide-react";
import type { ChaseSession } from "../../state/game-types";
import { historyToCsv } from "../../utils/csv";
import { formatElapsed } from "../../utils/time";

type Props = {
  open: boolean;
  sessions: ChaseSession[];
  onClose: () => void;
  onDelete: (id: string) => void;
  onRequestClear: () => void;
};

function download(filename: string, text: string, type: string) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function HistoryDrawer({ open, sessions, onClose, onDelete, onRequestClear }: Props) {
  if (!open) return null;

  return (
    <aside className="drawer" role="dialog" aria-modal="true" aria-label="Session history">
      <div className="drawer-header">
        <h2>Session history</h2>
        <button className="icon-button" type="button" onClick={onClose} aria-label="Close history">
          <X size={20} />
        </button>
      </div>
      <div className="drawer-actions">
        <button className="secondary-button" type="button" onClick={() => download("pokechaze-history.json", JSON.stringify(sessions, null, 2), "application/json")}>
          <Download size={18} />
          JSON
        </button>
        <button className="secondary-button" type="button" onClick={() => download("pokechaze-history.csv", historyToCsv(sessions), "text/csv")}>
          <Download size={18} />
          CSV
        </button>
        <button className="danger-button" type="button" onClick={onRequestClear} disabled={sessions.length === 0}>
          <Trash2 size={18} />
          Clear
        </button>
      </div>
      <div className="history-list">
        {sessions.length === 0 ? <p className="muted">No completed chases yet.</p> : null}
        {sessions.map((session) => (
          <article className="history-item" key={session.id}>
            <img src={session.artworkUrl ?? ""} alt="" />
            <div>
              <h3>{session.pokemonName}</h3>
              <p>
                {new Date(session.completedAt ?? session.startedAt).toLocaleString()} · {session.outcome}
              </p>
              <p>
                {session.packsOpened}
                {session.packGoal ? ` / ${session.packGoal}` : ""} packs · {formatElapsed(session.elapsedSeconds)} · {session.guesses.length} guesses
              </p>
            </div>
            <button className="icon-button" type="button" onClick={() => onDelete(session.id)} aria-label={`Delete ${session.pokemonName} history item`}>
              <Trash2 size={18} />
            </button>
          </article>
        ))}
      </div>
    </aside>
  );
}
