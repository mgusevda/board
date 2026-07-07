import { Request, Response } from "express";
import { EpicNotFoundError } from "../epics/epic.service";
import { TeamNotFoundError } from "../teams/team.service";
import {
  EpicTeamMismatchError,
  InvalidTicketFieldError,
  TicketNotFoundError,
  ticketService,
} from "./ticket.service";

function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) ? id : null;
}

function parseOptionalIntQuery(value: unknown): number | null | undefined {
  if (typeof value !== "string") return undefined;
  const parsed = Number(value);
  return Number.isInteger(parsed) ? parsed : null;
}

export const ticketController = {
  async list(req: Request, res: Response) {
    const teamId = parseOptionalIntQuery(req.query.teamId);
    const epicId = parseOptionalIntQuery(req.query.epicId);
    const state = typeof req.query.state === "string" ? req.query.state : undefined;

    if (teamId === null || epicId === null) {
      return res.status(400).json({ error: "Invalid teamId or epicId" });
    }

    const tickets = await ticketService.listTickets({
      teamId: teamId ?? undefined,
      epicId: epicId ?? undefined,
      state,
    });
    res.json(tickets);
  },

  async get(req: Request, res: Response) {
    const id = parseId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: "Invalid ticket id" });
    }
    try {
      const ticket = await ticketService.getTicket(id);
      res.json(ticket);
    } catch (error) {
      if (error instanceof TicketNotFoundError) {
        return res.status(404).json({ error: "Ticket not found" });
      }
      throw error;
    }
  },

  async create(req: Request, res: Response) {
    const { team_id: teamId, epic_id: epicId, type, title, body } = req.body ?? {};
    const parsedTeamId = parseId(teamId);
    if (parsedTeamId === null) {
      return res.status(400).json({ error: "team_id is required" });
    }
    let parsedEpicId: number | null = null;
    if (epicId !== undefined && epicId !== null) {
      parsedEpicId = parseId(epicId);
      if (parsedEpicId === null) {
        return res.status(400).json({ error: "Invalid epic_id" });
      }
    }

    try {
      const ticket = await ticketService.createTicket({
        teamId: parsedTeamId,
        epicId: parsedEpicId,
        type,
        title,
        body,
        createdBy: req.user!.id,
      });
      res.status(201).json(ticket);
    } catch (error) {
      if (error instanceof InvalidTicketFieldError) {
        return res.status(400).json({ error: error.message });
      }
      if (error instanceof EpicTeamMismatchError) {
        return res.status(400).json({ error: error.message });
      }
      if (error instanceof TeamNotFoundError) {
        return res.status(404).json({ error: "Team not found" });
      }
      if (error instanceof EpicNotFoundError) {
        return res.status(404).json({ error: "Epic not found" });
      }
      throw error;
    }
  },

  async update(req: Request, res: Response) {
    const id = parseId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: "Invalid ticket id" });
    }

    const body = req.body ?? {};
    const update: {
      teamId?: number;
      epicId?: number | null;
      type?: string;
      state?: string;
      title?: string;
      body?: string;
    } = {};

    if ("team_id" in body) {
      const parsed = parseId(body.team_id);
      if (parsed === null) {
        return res.status(400).json({ error: "Invalid team_id" });
      }
      update.teamId = parsed;
    }
    if ("epic_id" in body) {
      if (body.epic_id === null) {
        update.epicId = null;
      } else {
        const parsed = parseId(body.epic_id);
        if (parsed === null) {
          return res.status(400).json({ error: "Invalid epic_id" });
        }
        update.epicId = parsed;
      }
    }
    if ("type" in body) update.type = body.type;
    if ("state" in body) update.state = body.state;
    if ("title" in body) update.title = body.title;
    if ("body" in body) update.body = body.body;

    try {
      const ticket = await ticketService.updateTicket(id, update);
      res.json(ticket);
    } catch (error) {
      if (error instanceof InvalidTicketFieldError) {
        return res.status(400).json({ error: error.message });
      }
      if (error instanceof EpicTeamMismatchError) {
        return res.status(400).json({ error: error.message });
      }
      if (error instanceof TicketNotFoundError) {
        return res.status(404).json({ error: "Ticket not found" });
      }
      if (error instanceof TeamNotFoundError) {
        return res.status(404).json({ error: "Team not found" });
      }
      if (error instanceof EpicNotFoundError) {
        return res.status(404).json({ error: "Epic not found" });
      }
      throw error;
    }
  },

  async remove(req: Request, res: Response) {
    const id = parseId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: "Invalid ticket id" });
    }
    try {
      await ticketService.deleteTicket(id);
      res.status(204).send();
    } catch (error) {
      if (error instanceof TicketNotFoundError) {
        return res.status(404).json({ error: "Ticket not found" });
      }
      throw error;
    }
  },
};
