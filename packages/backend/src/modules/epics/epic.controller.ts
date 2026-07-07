import { Request, Response } from "express";
import { TeamNotFoundError } from "../teams/team.service";
import {
  EpicHasDependentsError,
  EpicNotFoundError,
  InvalidEpicTitleError,
  epicService,
} from "./epic.service";

function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) ? id : null;
}

export const epicController = {
  async list(req: Request, res: Response) {
    const teamIdParam = req.query.teamId;
    let teamId: number | undefined;
    if (typeof teamIdParam === "string") {
      const parsed = parseId(teamIdParam);
      if (parsed === null) {
        return res.status(400).json({ error: "Invalid teamId" });
      }
      teamId = parsed;
    }
    const epics = await epicService.listEpics(teamId);
    res.json(epics);
  },

  async create(req: Request, res: Response) {
    const { team_id: teamId, title, description } = req.body ?? {};
    const parsedTeamId = parseId(teamId);
    if (parsedTeamId === null) {
      return res.status(400).json({ error: "team_id is required" });
    }
    try {
      const epic = await epicService.createEpic(parsedTeamId, title, description ?? null);
      res.status(201).json(epic);
    } catch (error) {
      if (error instanceof InvalidEpicTitleError) {
        return res.status(400).json({ error: error.message });
      }
      if (error instanceof TeamNotFoundError) {
        return res.status(404).json({ error: "Team not found" });
      }
      throw error;
    }
  },

  async update(req: Request, res: Response) {
    const id = parseId(req.params.id);
    if (id === null) {
      return res.status(400).json({ error: "Invalid epic id" });
    }
    const { title, description } = req.body ?? {};
    try {
      const epic = await epicService.updateEpic(id, title, description ?? null);
      res.json(epic);
    } catch (error) {
      if (error instanceof InvalidEpicTitleError) {
        return res.status(400).json({ error: error.message });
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
      return res.status(400).json({ error: "Invalid epic id" });
    }
    try {
      await epicService.deleteEpic(id);
      res.status(204).send();
    } catch (error) {
      if (error instanceof EpicNotFoundError) {
        return res.status(404).json({ error: "Epic not found" });
      }
      if (error instanceof EpicHasDependentsError) {
        return res
          .status(409)
          .json({ error: "Epic cannot be deleted while tickets reference it" });
      }
      throw error;
    }
  },
};
