import { FormEvent, useState } from "react";
import { ApiError } from "../api/client";

interface EpicFormPanelProps {
  title: string;
  submitLabel: string;
  initialTitle?: string;
  initialDescription?: string | null;
  onSubmit: (title: string, description: string | null) => Promise<void>;
  onCancel: () => void;
}

export function EpicFormPanel({
  title,
  submitLabel,
  initialTitle = "",
  initialDescription = "",
  onSubmit,
  onCancel,
}: EpicFormPanelProps) {
  const [epicTitle, setEpicTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!epicTitle.trim()) {
      setError("Title must not be empty");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(epicTitle, description.trim() ? description : null);
    } catch (submitError) {
      setError(submitError instanceof ApiError ? submitError.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="epic-panel">
      <h2 className="epic-panel__title">{title}</h2>
      <form onSubmit={handleSubmit}>
        <label className="field">
          <span className="field__label">Title</span>
          <input
            type="text"
            autoFocus
            value={epicTitle}
            onChange={(event) => setEpicTitle(event.target.value)}
          />
        </label>
        <label className="field">
          <span className="field__label">Description (optional)</span>
          <textarea
            rows={4}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>
        {error && <p className="field-error">{error}</p>}
        <div className="epic-panel__actions">
          <button type="button" className="button button--secondary" onClick={onCancel}>
            Cancel
          </button>
          <button type="submit" className="button button--primary" disabled={submitting}>
            {submitting ? "Saving…" : submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
