import { useNavigate } from "react-router-dom";
import { Epic } from "../api/epics";
import { Ticket } from "../api/tickets";
import { formatRelativeTime } from "../lib/relativeTime";
import { TICKET_TYPE_LABELS } from "../lib/ticketConstants";

interface TicketCardProps {
  ticket: Ticket;
  epicsById: Map<number, Epic>;
  onDragStart: (ticket: Ticket) => void;
  onDragEnd: () => void;
}

export function TicketCard({ ticket, epicsById, onDragStart, onDragEnd }: TicketCardProps) {
  const navigate = useNavigate();
  const epic = ticket.epic_id !== null ? epicsById.get(ticket.epic_id) : undefined;

  return (
    <div
      className="ticket-card"
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", String(ticket.id));
        onDragStart(ticket);
      }}
      onDragEnd={onDragEnd}
      onClick={() => navigate(`/tickets/${ticket.id}`)}
    >
      <span className={`ticket-card__badge ticket-card__badge--${ticket.type}`}>
        {TICKET_TYPE_LABELS[ticket.type]}
      </span>
      <div className="ticket-card__title">{ticket.title}</div>
      {epic && <div className="ticket-card__meta">Epic: {epic.title}</div>}
      <div className="ticket-card__meta">{formatRelativeTime(ticket.modified_at)}</div>
    </div>
  );
}
