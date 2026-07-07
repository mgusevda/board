import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Epic, fetchEpics } from "../api/epics";
import { Team, fetchTeams } from "../api/teams";
import { fetchTickets, Ticket, TicketState, TicketType, updateTicket } from "../api/tickets";
import { BoardColumn } from "../components/BoardColumn";
import { TICKET_STATES, TICKET_STATE_LABELS, TICKET_TYPES, TICKET_TYPE_LABELS } from "../lib/ticketConstants";

export function BoardPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedTeamId = searchParams.get("team");

  const [teams, setTeams] = useState<Team[] | null>(null);
  const [epics, setEpics] = useState<Epic[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dragError, setDragError] = useState<string | null>(null);

  const [typeFilter, setTypeFilter] = useState<TicketType | "">("");
  const [epicFilter, setEpicFilter] = useState<string>("");
  const [search, setSearch] = useState("");

  const [draggingTicket, setDraggingTicket] = useState<Ticket | null>(null);
  const [dragOverState, setDragOverState] = useState<TicketState | null>(null);

  useEffect(() => {
    fetchTeams()
      .then((fetchedTeams) => {
        setTeams(fetchedTeams);
        if (!selectedTeamId && fetchedTeams.length > 0) {
          setSearchParams({ team: String(fetchedTeams[0].id) }, { replace: true });
        }
      })
      .catch(() => setLoadError("Failed to load teams"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedTeamId) return;
    const teamId = Number(selectedTeamId);
    setLoading(true);
    setLoadError(null);
    setEpicFilter("");

    Promise.all([fetchTickets(teamId), fetchEpics(teamId)])
      .then(([fetchedTickets, fetchedEpics]) => {
        setTickets(fetchedTickets);
        setEpics(fetchedEpics);
      })
      .catch(() => setLoadError("Failed to load board data"))
      .finally(() => setLoading(false));
  }, [selectedTeamId]);

  const epicsById = useMemo(() => {
    const map = new Map<number, Epic>();
    epics.forEach((epic) => map.set(epic.id, epic));
    return map;
  }, [epics]);

  const visibleTickets = useMemo(() => {
    const searchLower = search.trim().toLowerCase();
    return tickets.filter((ticket) => {
      if (typeFilter && ticket.type !== typeFilter) return false;
      if (epicFilter && String(ticket.epic_id) !== epicFilter) return false;
      if (searchLower && !ticket.title.toLowerCase().includes(searchLower)) return false;
      return true;
    });
  }, [tickets, typeFilter, epicFilter, search]);

  function handleClearFilters() {
    setTypeFilter("");
    setEpicFilter("");
    setSearch("");
  }

  async function handleDrop(targetState: TicketState) {
    setDragOverState(null);
    const ticket = draggingTicket;
    setDraggingTicket(null);
    if (!ticket || ticket.state === targetState) return;

    const previousState = ticket.state;
    setTickets((current) =>
      current.map((t) => (t.id === ticket.id ? { ...t, state: targetState } : t))
    );

    try {
      const updated = await updateTicket(ticket.id, { state: targetState });
      setTickets((current) => current.map((t) => (t.id === ticket.id ? updated : t)));
    } catch {
      setTickets((current) =>
        current.map((t) => (t.id === ticket.id ? { ...t, state: previousState } : t))
      );
      setDragError("Failed to move ticket. Please try again.");
    }
  }

  if (teams !== null && teams.length === 0) {
    return (
      <div className="page-status">No teams exist yet. Create one to get started.</div>
    );
  }

  return (
    <div className="board-page">
      <div className="board-toolbar">
        <div className="board-toolbar__row">
          <label className="board-toolbar__field">
            <span className="board-toolbar__label">Team</span>
            <select
              value={selectedTeamId ?? ""}
              onChange={(event) => setSearchParams({ team: event.target.value })}
            >
              {teams?.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="button button--primary board-toolbar__new-ticket"
            onClick={() => navigate(`/tickets/new?team=${selectedTeamId ?? ""}`)}
          >
            + New ticket
          </button>
        </div>

        <div className="board-toolbar__row">
          <label className="board-toolbar__field">
            <span className="board-toolbar__label">Search</span>
            <input
              type="text"
              placeholder="Search title..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <label className="board-toolbar__field">
            <span className="board-toolbar__label">Type</span>
            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value as TicketType | "")}
            >
              <option value="">All types</option>
              {TICKET_TYPES.map((type) => (
                <option key={type} value={type}>
                  {TICKET_TYPE_LABELS[type]}
                </option>
              ))}
            </select>
          </label>
          <label className="board-toolbar__field">
            <span className="board-toolbar__label">Epic</span>
            <select value={epicFilter} onChange={(event) => setEpicFilter(event.target.value)}>
              <option value="">All epics</option>
              {epics.map((epic) => (
                <option key={epic.id} value={epic.id}>
                  {epic.title}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="button button--secondary" onClick={handleClearFilters}>
            Clear
          </button>
          <span className="board-toolbar__count">{visibleTickets.length} tickets</span>
        </div>
      </div>

      {dragError && (
        <div className="board-error-banner">
          {dragError}
          <button type="button" onClick={() => setDragError(null)}>
            Dismiss
          </button>
        </div>
      )}

      {loadError && <div className="board-error-banner">{loadError}</div>}
      {loading && <div className="page-status">Loading board...</div>}

      {!loading && !loadError && (
        <div className="board-columns">
          {TICKET_STATES.map((state) => (
            <BoardColumn
              key={state}
              state={state}
              label={TICKET_STATE_LABELS[state]}
              tickets={visibleTickets.filter((ticket) => ticket.state === state)}
              epicsById={epicsById}
              onDragStartTicket={setDraggingTicket}
              onDragEndTicket={() => setDraggingTicket(null)}
              onDropTicket={handleDrop}
              isDragOver={dragOverState === state}
              onDragEnterColumn={setDragOverState}
            />
          ))}
        </div>
      )}
    </div>
  );
}
