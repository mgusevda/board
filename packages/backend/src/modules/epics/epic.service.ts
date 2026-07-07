import { teamRepository } from "../teams/team.repository";
import { TeamNotFoundError } from "../teams/team.service";
import { Epic, epicRepository } from "./epic.repository";

export class InvalidEpicTitleError extends Error {}
export class EpicNotFoundError extends Error {}
export class EpicHasDependentsError extends Error {}

const FOREIGN_KEY_VIOLATION = "23503";

function normalizeTitle(title: string): string {
  const trimmed = (title ?? "").trim();
  if (!trimmed) {
    throw new InvalidEpicTitleError("Epic title must not be empty");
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

export const epicService = {
  listEpics: (teamId?: number): Promise<Epic[]> => epicRepository.findAll(teamId),

  async createEpic(
    teamId: number,
    rawTitle: string,
    description: string | null
  ): Promise<Epic> {
    const title = normalizeTitle(rawTitle);

    const team = await teamRepository.findById(teamId);
    if (!team) {
      throw new TeamNotFoundError();
    }

    return epicRepository.create(teamId, title, description ?? null);
  },

  async updateEpic(
    id: number,
    rawTitle: string,
    description: string | null
  ): Promise<Epic> {
    const title = normalizeTitle(rawTitle);

    const existing = await epicRepository.findById(id);
    if (!existing) {
      throw new EpicNotFoundError();
    }

    return epicRepository.update(id, title, description ?? null);
  },

  async deleteEpic(id: number): Promise<void> {
    const existing = await epicRepository.findById(id);
    if (!existing) {
      throw new EpicNotFoundError();
    }

    try {
      await epicRepository.delete(id);
    } catch (error) {
      if (isPgErrorWithCode(error, FOREIGN_KEY_VIOLATION)) {
        throw new EpicHasDependentsError();
      }
      throw error;
    }
  },
};
