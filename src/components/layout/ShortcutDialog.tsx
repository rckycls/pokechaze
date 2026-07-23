import { X } from "lucide-react";

const shortcuts = [
  ["Space", "Start shuffle from setup"],
  ["R", "Reveal Pokemon"],
  ["S", "Skip guessing"],
  ["P", "Add one opened pack"],
  ["U", "Undo one opened pack"],
  ["C", "Mark target as pulled"],
  ["N", "Start a new chase"],
  ["M", "Toggle mute"],
  ["Escape", "Close dialogs and panels"]
] as const;

export function ShortcutDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts">
        <div className="drawer-header">
          <h2>Keyboard shortcuts</h2>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close shortcuts">
            <X size={20} />
          </button>
        </div>
        <dl className="shortcut-list">
          {shortcuts.map(([key, action]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{action}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
