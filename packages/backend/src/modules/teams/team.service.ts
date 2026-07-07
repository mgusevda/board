import { Team, teamRepository } from "./team.repository";

export class InvalidTeamNameError extends Error {}
export class TeamNameConflictError extends Error {}
export class TeamNotFoundError extends Error {}
export class TeamHasDependentsError extends Error {}

const UNIQUE_VIOLATION = "23505";
const FOREIGN_KEY_VIOLATION = "23503";

function normalizeName(name: string): string {
  const trimmed = (name ?? "").trim();
  if (!trimmed) {
    throw new InvalidTeamNameError("Team name must not be empty");
  }
  return trimmed;
}

function isPgErrorWithCode(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === code
  );
}

export const teamService = {
  listTeams: (): Promise<Team[]> => teamRepository.findAll(),

  async createTeam(rawName: string): Promise<Team> {
    const name = normalizeName(rawName);

    if (await teamRepository.findByNameCaseInsensitive(name)) {
      throw new TeamNameConflictError();
    }

    try {
      return await teamRepository.create(name);
    } catch (error) {
      if (isPgErrorWithCode(error, UNIQUE_VIOLATION)) {
        throw new TeamNameConflictError();
      }
      throw error;
    }
  },

  async renameTeam(id: number, rawName: string): Promise<Team> {
    const name = normalizeName(rawName);

    const existing = await teamRepository.findById(id);
    if (!existing) {
      throw new TeamNotFoundError();
    }

    if (await teamRepository.findByNameCaseInsensitive(name, id)) {
      throw new TeamNameConflictError();
    }

    try {
      return await teamRepository.rename(id, name);
    } catch (error) {
      if (isPgErrorWithCode(error, UNIQUE_VIOLATION)) {
        throw new TeamNameConflictError();
      }
      throw error;
    }
  },

  async deleteTeam(id: number): Promise<void> {
    const existing = await teamRepository.findById(id);
    if (!existing) {
      throw new TeamNotFoundError();
    }

    try {
      await teamRepository.delete(id);
    } catch (error) {
      if (isPgErrorWithCode(error, FOREIGN_KEY_VIOLATION)) {
        throw new TeamHasDependentsError();
      }
      throw error;
    }
  },
};
