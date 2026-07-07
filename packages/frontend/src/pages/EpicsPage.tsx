import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { EpicFormPanel } from "../components/EpicFormPanel";
import { createEpic, deleteEpic, Epic, fetchEpics, renameEpic } from "../api/epics";
import { fetchTeams, Team } from "../api/teams";
import { formatSmartDate } from "../lib/formatSmartDate";

type PanelState = { mode: "create" } | { mode: "edit"; epic: Epic } | null;

export function EpicsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedTeamId = searchParams.get("team");

  const [teams, setTeams] = useState<Team[] | null>(null);
  const [epics, setEpics] = useState<Epic[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [panel, setPanel] = useState<PanelState>(null);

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

  function loadEpics(teamId: number) {
    setLoading(true);
    setLoadError(null);
    fetchEpics(teamId)
      .then(setEpics)
      .catch(() => setLoadError("Failed to load epics"))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    if (!selectedTeamId) return;
    setPanel(null);
    loadEpics(Number(selectedTeamId));
  }, [selectedTeamId]);

  async function handleCreate(title: string, description: string | null) {
    await createEpic(Number(selectedTeamId), title, description);
    setPanel(null);
    loadEpics(Number(selectedTeamId));
  }

  async function handleRename(epic: Epic, title: string, description: string | null) {
    await renameEpic(epic.id, title, description);
    setPanel(null);
    loadEpics(Number(selectedTeamId));
  }

  async function handleDelete(epic: Epic) {
    if (!window.confirm(`Delete epic "${epic.title}"?`)) {
      return;
    }
    setDeleteError(null);
    try {
      await deleteEpic(epic.id);
      if (panel?.mode === "edit" && panel.epic.id === epic.id) {
        setPanel(null);
      }
      loadEpics(Number(selectedTeamId));
    } catch {
      setDeleteError(`Failed to delete "${epic.title}". It may still be referenced by tickets.`);
    }
  }

  if (teams !== null && teams.length === 0) {
    return <div className="page-status">No teams exist yet. Create one to get started.</div>;
  }

  if (loadError) {
    return <div className="page-status">{loadError}</div>;
  }

  return (
    <div className="epics-page">
      <h1>Epics</h1>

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
          onClick={() => setPanel({ mode: "create" })}
        >
          + Create epic
        </button>
      </div>

      {deleteError && <div className="board-error-banner">{deleteError}</div>}

      <div className="epics-page__grid">
        {loading ? (
          <div className="page-status">Loading epics...</div>
        ) : (
          <div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Tickets</th>
                  <th>Modified</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {epics.map((epic) => {
                  const hasDependents = epic.ticket_count > 0;
                  return (
                    <tr key={epic.id}>
                      <td>
                        <div className="data-table__primary">{epic.title}</div>
                        {epic.description && (
                          <div className="data-table__secondary">{epic.description}</div>
                        )}
                      </td>
                      <td>{epic.ticket_count}</td>
                      <td>{formatSmartDate(epic.updated_at)}</td>
                      <td>
                        <div className="data-table__actions">
                          <button
                            type="button"
                            className="button button--secondary"
                            onClick={() => setPanel({ mode: "edit", epic })}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="icon-button"
                            disabled={hasDependents}
                            title={
                              hasDependents
                                ? "Delete is disabled while tickets reference the epic."
                                : undefined
                            }
                            onClick={() => handleDelete(epic)}
                          >
                            ×
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="hint-text">Delete is disabled while tickets reference the epic.</p>
          </div>
        )}

        {panel?.mode === "create" && (
          <EpicFormPanel
            title="Create epic"
            submitLabel="Create"
            onSubmit={handleCreate}
            onCancel={() => setPanel(null)}
          />
        )}
        {panel?.mode === "edit" && (
          <EpicFormPanel
            title="Edit epic"
            submitLabel="Save"
            initialTitle={panel.epic.title}
            initialDescription={panel.epic.description}
            onSubmit={(title, description) => handleRename(panel.epic, title, description)}
            onCancel={() => setPanel(null)}
          />
        )}
        {panel === null && !loading && (
          <div className="epic-panel__placeholder">
            Select an epic to edit, or create a new one.
          </div>
        )}
      </div>
    </div>
  );
}
