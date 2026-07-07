import { epicRepository } from "../epics/epic.repository";
import { EpicNotFoundError } from "../epics/epic.service";
import { teamRepository } from "../teams/team.repository";
import { TeamNotFoundError } from "../teams/team.service";
import {
  Ticket,
  TicketFieldUpdates,
  TicketFilters,
  ticketRepository,
} from "./ticket.repository";

export class InvalidTicketFieldError extends Error {}
export class TicketNotFoundError extends Error {}
export class EpicTeamMismatchError extends Error {}

const TICKET_TYPES = ["bug", "feature", "fix"];
const TICKET_STATES = [
  "new",
  "ready_for_implementation",
  "in_progress",
  "ready_for_acceptance",
  "done",
];

const FOREIGN_KEY_VIOLATION = "23503";
const CHECK_VIOLATION = "23514";

function isPgErrorWithCode(error: unknown, code: string): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === code
  );
}

function normalizeRequiredText(value: string, fieldName: string): string {
  const trimmed = (value ?? "").trim();
  if (!trimmed) {
    throw new InvalidTicketFieldError(`${fieldName} must not be empty`);
  }
  return trimmed;
}

function assertValidType(type: string): void {
  if (!TICKET_TYPES.includes(type)) {
    throw new InvalidTicketFieldError(
      `type must be one of: ${TICKET_TYPES.join(", ")}`
    );
  }
}

function assertValidState(state: string): void {
  if (!TICKET_STATES.includes(state)) {
    throw new InvalidTicketFieldError(
      `state must be one of: ${TICKET_STATES.join(", ")}`
    );
  }
}

async function assertEpicBelongsToTeam(
  epicId: number,
  teamId: number
): Promise<void> {
  const epic = await epicRepository.findById(epicId);
  if (!epic) {
    throw new EpicNotFoundError();
  }
  if (epic.team_id !== teamId) {
    throw new EpicTeamMismatchError(
      "Epic does not belong to the ticket's team"
    );
  }
}

export interface CreateTicketRequest {
  teamId: number;
  epicId: number | null;
  type: string;
  title: string;
  body: string;
  createdBy: number;
}

export interface UpdateTicketRequest {
  teamId?: number;
  epicId?: number | null;
  type?: string;
  state?: string;
  title?: string;
  body?: string;
}

export const ticketService = {
  listTickets: (filters?: TicketFilters): Promise<Ticket[]> =>
    ticketRepository.findAll(filters),

  async getTicket(id: number): Promise<Ticket> {
    const ticket = await ticketRepository.findById(id);
    if (!ticket) {
      throw new TicketNotFoundError();
    }
    return ticket;
  },

  async createTicket(input: CreateTicketRequest): Promise<Ticket> {
    const title = normalizeRequiredText(input.title, "title");
    const body = normalizeRequiredText(input.body, "body");
    assertValidType(input.type);

    const team = await teamRepository.findById(input.teamId);
    if (!team) {
      throw new TeamNotFoundError();
    }

    if (input.epicId !== null) {
      await assertEpicBelongsToTeam(input.epicId, input.teamId);
    }

    try {
      return await ticketRepository.create({
        teamId: input.teamId,
        epicId: input.epicId,
        type: input.type,
        title,
        body,
        createdBy: input.createdBy,
      });
    } catch (error) {
      if (
        isPgErrorWithCode(error, FOREIGN_KEY_VIOLATION) ||
        isPgErrorWithCode(error, CHECK_VIOLATION)
      ) {
        throw new InvalidTicketFieldError("Invalid team, epic, or type");
      }
      throw error;
    }
  },

  async updateTicket(id: number, input: UpdateTicketRequest): Promise<Ticket> {
    const existing = await ticketRepository.findById(id);
    if (!existing) {
      throw new TicketNotFoundError();
    }

    const mergedTeamId = input.teamId ?? existing.team_id;
    const mergedEpicId =
      input.epicId !== undefined ? input.epicId : existing.epic_id;
    const mergedType = input.type ?? existing.type;
    const mergedState = input.state ?? existing.state;
    const mergedTitle =
      input.title !== undefined
        ? normalizeRequiredText(input.title, "title")
        : existing.title;
    const mergedBody =
      input.body !== undefined
        ? normalizeRequiredText(input.body, "body")
        : existing.body;

    assertValidType(mergedType);
    assertValidState(mergedState);

    if (mergedTeamId !== existing.team_id) {
      const team = await teamRepository.findById(mergedTeamId);
      if (!team) {
        throw new TeamNotFoundError();
      }
    }

    if (mergedEpicId !== null) {
      await assertEpicBelongsToTeam(mergedEpicId, mergedTeamId);
    }

    const changedFields: TicketFieldUpdates = {};
    if (mergedTeamId !== existing.team_id) changedFields.team_id = mergedTeamId;
    if (mergedEpicId !== existing.epic_id) changedFields.epic_id = mergedEpicId;
    if (mergedType !== existing.type) changedFields.type = mergedType;
    if (mergedState !== existing.state) changedFields.state = mergedState;
    if (mergedTitle !== existing.title) changedFields.title = mergedTitle;
    if (mergedBody !== existing.body) changedFields.body = mergedBody;

    if (Object.keys(changedFields).length === 0) {
      return existing;
    }

    try {
      return await ticketRepository.update(id, changedFields);
    } catch (error) {
      if (
        isPgErrorWithCode(error, FOREIGN_KEY_VIOLATION) ||
        isPgErrorWithCode(error, CHECK_VIOLATION)
      ) {
        throw new InvalidTicketFieldError("Invalid team, epic, type, or state");
      }
      throw error;
    }
  },

  async deleteTicket(id: number): Promise<void> {
    const existing = await ticketRepository.findById(id);
    if (!existing) {
      throw new TicketNotFoundError();
    }
    await ticketRepository.delete(id);
  },
};
