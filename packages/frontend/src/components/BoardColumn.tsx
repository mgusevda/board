import { Epic } from "../api/epics";
import { Ticket, TicketState } from "../api/tickets";
import { TicketCard } from "./TicketCard";

interface BoardColumnProps {
  state: TicketState;
  label: string;
  tickets: Ticket[];
  epicsById: Map<number, Epic>;
  onDragStartTicket: (ticket: Ticket) => void;
  onDragEndTicket: () => void;
  onDropTicket: (state: TicketState) => void;
  isDragOver: boolean;
  onDragEnterColumn: (state: TicketState) => void;
}

export function BoardColumn({
  state,
  label,
  tickets,
  epicsById,
  onDragStartTicket,
  onDragEndTicket,
  onDropTicket,
  isDragOver,
  onDragEnterColumn,
}: BoardColumnProps) {
  const sorted = [...tickets].sort(
    (a, b) => new Date(b.modified_at).getTime() - new Date(a.modified_at).getTime()
  );

  return (
    <div
      className={isDragOver ? "board-column board-column--drag-over" : "board-column"}
      onDragOver={(event) => {
        event.preventDefault();
        onDragEnterColumn(state);
      }}
      onDrop={(event) => {
        event.preventDefault();
        onDropTicket(state);
      }}
    >
      <div className="board-column__header">
        <span>{label}</span>
        <span className="board-column__count">{sorted.length}</span>
      </div>
      <div className="board-column__cards">
        {sorted.length === 0 && <div className="board-column__empty">No tickets</div>}
        {sorted.map((ticket) => (
          <TicketCard
            key={ticket.id}
            ticket={ticket}
            epicsById={epicsById}
            onDragStart={onDragStartTicket}
            onDragEnd={onDragEndTicket}
          />
        ))}
      </div>
    </div>
  );
}
