import { Request, Response } from "express";
import {
  InvalidTeamNameError,
  TeamHasDependentsError,
  TeamNameConflictError,
  TeamNotFoundError,
  teamService,
} from "./team.service";

function parseId(req: Request): number | null {
  const id = Number(req.params.id);
  return Number.isInteger(id) ? id : null;
}

export const teamController = {
  async list(_req: Request, res: Response) {
    const teams = await teamService.listTeams();
    res.json(teams);
  },

  async create(req: Request, res: Response) {
    const { name } = req.body ?? {};
    try {
      const team = await teamService.createTeam(name);
      res.status(201).json(team);
    } catch (error) {
      if (error instanceof InvalidTeamNameError) {
        return res.status(400).json({ error: error.message });
      }
      if (error instanceof TeamNameConflictError) {
        return res.status(409).json({ error: "A team with that name already exists" });
      }
      throw error;
    }
  },

  async rename(req: Request, res: Response) {
    const id = parseId(req);
    if (id === null) {
      return res.status(400).json({ error: "Invalid team id" });
    }
    const { name } = req.body ?? {};
    try {
      const team = await teamService.renameTeam(id, name);
      res.json(team);
    } catch (error) {
      if (error instanceof InvalidTeamNameError) {
        return res.status(400).json({ error: error.message });
      }
      if (error instanceof TeamNotFoundError) {
        return res.status(404).json({ error: "Team not found" });
      }
      if (error instanceof TeamNameConflictError) {
        return res.status(409).json({ error: "A team with that name already exists" });
      }
      throw error;
    }
  },

  async remove(req: Request, res: Response) {
    const id = parseId(req);
    if (id === null) {
      return res.status(400).json({ error: "Invalid team id" });
    }
    try {
      await teamService.deleteTeam(id);
      res.status(204).send();
    } catch (error) {
      if (error instanceof TeamNotFoundError) {
        return res.status(404).json({ error: "Team not found" });
      }
      if (error instanceof TeamHasDependentsError) {
        return res
          .status(409)
          .json({ error: "Team cannot be deleted while it contains tickets or epics" });
      }
      throw error;
    }
  },
};
