import { FormEvent, useEffect, useId, useState } from "react";
import { Epic, fetchEpics } from "../api/epics";
import { TicketType } from "../api/tickets";
import { Team, fetchTeams } from "../api/teams";
import { TICKET_TYPES, TICKET_TYPE_LABELS } from "../lib/ticketConstants";

export interface TicketFormValues {
  teamId: number;
  epicId: number | null;
  type: TicketType;
  title: string;
  body: string;
}

interface TicketFormProps {
  initialValues: TicketFormValues;
  submitLabel: string;
  onSubmit: (values: TicketFormValues) => Promise<void>;
  extra?: React.ReactNode;
  renderSubmitButton?: boolean;
  formId?: string;
}

export function TicketForm({
  initialValues,
  submitLabel,
  onSubmit,
  extra,
  renderSubmitButton = true,
  formId,
}: TicketFormProps) {
  const generatedId = useId();
  const resolvedFormId = formId ?? generatedId;

  const [teams, setTeams] = useState<Team[]>([]);
  const [epics, setEpics] = useState<Epic[]>([]);
  const [teamId, setTeamId] = useState(initialValues.teamId);
  const [epicId, setEpicId] = useState<number | null>(initialValues.epicId);
  const [type, setType] = useState<TicketType>(initialValues.type);
  const [title, setTitle] = useState(initialValues.title);
  const [body, setBody] = useState(initialValues.body);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTeams().then(setTeams).catch(() => setError("Failed to load teams"));
  }, []);

  useEffect(() => {
    fetchEpics(teamId).then(setEpics).catch(() => setError("Failed to load epics"));
  }, [teamId]);

  function handleTeamChange(newTeamId: number) {
    setTeamId(newTeamId);
    setEpicId(null);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!title.trim() || !body.trim()) {
      setError("Title and body must not be empty");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({ teamId, epicId, type, title, body });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form id={resolvedFormId} className="ticket-form" onSubmit={handleSubmit}>
      <div className="ticket-form__row">
        <label className="field">
          <span className="field__label">Team</span>
          <select value={teamId} onChange={(event) => handleTeamChange(Number(event.target.value))}>
            {teams.map((team) => (
              <option key={team.id} value={team.id}>
                {team.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field__label">Type</span>
          <select value={type} onChange={(event) => setType(event.target.value as TicketType)}>
            {TICKET_TYPES.map((ticketType) => (
              <option key={ticketType} value={ticketType}>
                {TICKET_TYPE_LABELS[ticketType]}
              </option>
            ))}
          </select>
        </label>

        {extra}
      </div>

      <label className="field">
        <span className="field__label">Epic</span>
        <select
          value={epicId ?? ""}
          onChange={(event) => setEpicId(event.target.value ? Number(event.target.value) : null)}
        >
          <option value="">No epic</option>
          {epics.map((epic) => (
            <option key={epic.id} value={epic.id}>
              {epic.title}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span className="field__label">Title</span>
        <input type="text" value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>

      <label className="field">
        <span className="field__label">Body</span>
        <textarea
          className="ticket-form__body"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          rows={6}
        />
      </label>

      {error && <p className="field-error">{error}</p>}

      {renderSubmitButton && (
        <button type="submit" className="button button--primary" disabled={submitting}>
          {submitting ? "Saving…" : submitLabel}
        </button>
      )}
    </form>
  );
}
