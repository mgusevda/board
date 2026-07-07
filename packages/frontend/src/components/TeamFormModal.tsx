import { FormEvent, useState } from "react";
import { ApiError } from "../api/client";

interface TeamFormModalProps {
  title: string;
  submitLabel: string;
  initialName?: string;
  onSubmit: (name: string) => Promise<void>;
  onClose: () => void;
}

export function TeamFormModal({
  title,
  submitLabel,
  initialName = "",
  onSubmit,
  onClose,
}: TeamFormModalProps) {
  const [name, setName] = useState(initialName);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(name);
    } catch (submitError) {
      setError(submitError instanceof ApiError ? submitError.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(event) => event.stopPropagation()}>
        <h2 className="modal__title">{title}</h2>
        <form onSubmit={handleSubmit}>
          <label className="field">
            <span className="field__label">Team name</span>
            <input
              type="text"
              autoFocus
              placeholder="e.g. Platform Engineering"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          {error && <p className="field-error">{error}</p>}
          <div className="modal__actions">
            <button type="button" className="button button--secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="button button--primary" disabled={submitting}>
              {submitting ? "Saving…" : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
