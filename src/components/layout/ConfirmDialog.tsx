import { AlertTriangle, X } from "lucide-react";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  tone?: "danger" | "neutral";
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({ open, title, message, confirmLabel = "Confirm", tone = "neutral", onConfirm, onCancel }: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal confirm-modal" role="dialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message">
        <div className="confirm-icon" aria-hidden="true">
          <AlertTriangle size={24} />
        </div>
        <div className="confirm-copy">
          <div className="drawer-header">
            <h2 id="confirm-title">{title}</h2>
            <button className="icon-button" type="button" onClick={onCancel} aria-label="Close dialog">
              <X size={20} />
            </button>
          </div>
          <p id="confirm-message">{message}</p>
          <div className="confirm-actions">
            <button className="secondary-button" type="button" onClick={onCancel}>
              Cancel
            </button>
            <button className={tone === "danger" ? "danger-button" : "primary-button"} type="button" onClick={onConfirm}>
              {confirmLabel}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
