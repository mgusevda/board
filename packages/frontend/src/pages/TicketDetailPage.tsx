import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { CommentsPanel } from "../components/CommentsPanel";
import { TicketForm, TicketFormValues } from "../components/TicketForm";
import { Comment, fetchComments } from "../api/comments";
import { Team, fetchTeams } from "../api/teams";
import { deleteTicket, fetchTicket, Ticket, TicketState, updateTicket } from "../api/tickets";
import { formatUtcDateTime } from "../lib/formatUtc";
import { TICKET_STATES, TICKET_STATE_LABELS } from "../lib/ticketConstants";

const TICKET_FORM_ID = "ticket-edit-form";

export function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const ticketId = Number(id);

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [team, setTeam] = useState<Team | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [state, setState] = useState<TicketState>("new");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    Promise.all([fetchTicket(ticketId), fetchTeams(), fetchComments(ticketId)])
      .then(([fetchedTicket, teams, fetchedComments]) => {
        setTicket(fetchedTicket);
        setTeam(teams.find((t) => t.id === fetchedTicket.team_id) ?? null);
        setComments(fetchedComments);
        setState(fetchedTicket.state);
      })
      .catch(() => setLoadError("Ticket not found"));
  }, [ticketId]);

  async function handleSubmit(values: TicketFormValues) {
    const updated = await updateTicket(ticketId, {
      team_id: values.teamId,
      epic_id: values.epicId,
      type: values.type,
      title: values.title,
      body: values.body,
      state,
    });
    setTicket(updated);
  }

  async function handleDelete() {
    if (!window.confirm("Delete this ticket? This will also delete its comments.")) {
      return;
    }
    setDeleting(true);
    try {
      await deleteTicket(ticketId);
      navigate("/board");
    } catch {
      setDeleting(false);
      setLoadError("Failed to delete ticket");
    }
  }

  if (loadError) {
    return <div className="page-status">{loadError}</div>;
  }

  if (!ticket) {
    return <div className="page-status">Loading ticket...</div>;
  }

  return (
    <div className="ticket-detail">
      <Link className="ticket-detail__breadcrumb" to={`/board?team=${ticket.team_id}`}>
        ← Back to {team ? team.name : "Team"}
      </Link>

      <div className="ticket-detail__header">
        <div>
          <p className="ticket-detail__meta">
            TCK-{ticket.id} • Created by {ticket.created_by_email} • Created{" "}
            {formatUtcDateTime(ticket.created_at)} • Modified {formatUtcDateTime(ticket.modified_at)}
          </p>
          <h1>{ticket.title}</h1>
        </div>
        <div className="ticket-detail__actions">
          <button
            type="button"
            className="button button--secondary ticket-detail__delete"
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? "Deleting…" : "Delete"}
          </button>
          <button type="submit" form={TICKET_FORM_ID} className="button button--primary">
            Save
          </button>
        </div>
      </div>

      <div className="ticket-detail__grid">
        <TicketForm
          formId={TICKET_FORM_ID}
          renderSubmitButton={false}
          initialValues={{
            teamId: ticket.team_id,
            epicId: ticket.epic_id,
            type: ticket.type,
            title: ticket.title,
            body: ticket.body,
          }}
          submitLabel="Save"
          onSubmit={handleSubmit}
          extra={
            <label className="field">
              <span className="field__label">State</span>
              <select value={state} onChange={(event) => setState(event.target.value as TicketState)}>
                {TICKET_STATES.map((ticketState) => (
                  <option key={ticketState} value={ticketState}>
                    {TICKET_STATE_LABELS[ticketState]}
                  </option>
                ))}
              </select>
            </label>
          }
        />

        <CommentsPanel
          ticketId={ticketId}
          comments={comments}
          onCommentAdded={(comment) => setComments((current) => [...current, comment])}
        />
      </div>
    </div>
  );
}
