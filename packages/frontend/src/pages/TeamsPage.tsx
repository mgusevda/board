import { useEffect, useState } from "react";
import { TeamFormModal } from "../components/TeamFormModal";
import { createTeam, deleteTeam, fetchTeams, renameTeam, Team } from "../api/teams";
import { formatSmartDate } from "../lib/formatSmartDate";

type ModalState = { mode: "create" } | { mode: "edit"; team: Team } | null;

export function TeamsPage() {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalState>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  function loadTeams() {
    fetchTeams()
      .then(setTeams)
      .catch(() => setLoadError("Failed to load teams"));
  }

  useEffect(loadTeams, []);

  async function handleCreate(name: string) {
    await createTeam(name);
    setModal(null);
    loadTeams();
  }

  async function handleRename(team: Team, name: string) {
    await renameTeam(team.id, name);
    setModal(null);
    loadTeams();
  }

  async function handleDelete(team: Team) {
    if (!window.confirm(`Delete team "${team.name}"?`)) {
      return;
    }
    setDeleteError(null);
    try {
      await deleteTeam(team.id);
      loadTeams();
    } catch {
      setDeleteError(`Failed to delete "${team.name}". It may still contain tickets or epics.`);
    }
  }

  if (loadError) {
    return <div className="page-status">{loadError}</div>;
  }

  if (!teams) {
    return <div className="page-status">Loading teams...</div>;
  }

  return (
    <div className="teams-page">
      <div className="page-header">
        <div>
          <h1>Teams</h1>
          <p className="page-header__subtitle">All verified users can view and manage all teams.</p>
        </div>
        <button
          type="button"
          className="button button--primary"
          onClick={() => setModal({ mode: "create" })}
        >
          + Create team
        </button>
      </div>

      {deleteError && <div className="board-error-banner">{deleteError}</div>}

      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Tickets</th>
            <th>Epics</th>
            <th>Modified</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {teams.map((team) => {
            const hasDependents = team.ticket_count > 0 || team.epic_count > 0;
            return (
              <tr key={team.id}>
                <td className="data-table__primary">{team.name}</td>
                <td>{team.ticket_count}</td>
                <td>{team.epic_count}</td>
                <td>{formatSmartDate(team.updated_at)}</td>
                <td>
                  <div className="data-table__actions">
                    <button
                      type="button"
                      className="button button--secondary"
                      onClick={() => setModal({ mode: "edit", team })}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="button button--secondary"
                      disabled={hasDependents}
                      title={
                        hasDependents
                          ? "Delete is disabled while a team contains tickets or epics."
                          : undefined
                      }
                      onClick={() => handleDelete(team)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <p className="hint-text">Delete is disabled while a team contains tickets or epics.</p>

      {modal?.mode === "create" && (
        <TeamFormModal
          title="Create team"
          submitLabel="Create"
          onSubmit={handleCreate}
          onClose={() => setModal(null)}
        />
      )}
      {modal?.mode === "edit" && (
        <TeamFormModal
          title="Edit team"
          submitLabel="Save"
          initialName={modal.team.name}
          onSubmit={(name) => handleRename(modal.team, name)}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}
