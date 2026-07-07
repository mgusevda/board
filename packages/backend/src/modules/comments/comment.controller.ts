import { Request, Response } from "express";
import { TicketNotFoundError } from "../tickets/ticket.service";
import { commentService, InvalidCommentError } from "./comment.service";

function parseId(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) ? id : null;
}

export const commentController = {
  async list(req: Request, res: Response) {
    const ticketId = parseId(req.params.id);
    if (ticketId === null) {
      return res.status(400).json({ error: "Invalid ticket id" });
    }
    try {
      const comments = await commentService.listComments(ticketId);
      res.json(comments);
    } catch (error) {
      if (error instanceof TicketNotFoundError) {
        return res.status(404).json({ error: "Ticket not found" });
      }
      throw error;
    }
  },

  async create(req: Request, res: Response) {
    const ticketId = parseId(req.params.id);
    if (ticketId === null) {
      return res.status(400).json({ error: "Invalid ticket id" });
    }
    const { body } = req.body ?? {};
    try {
      const comment = await commentService.addComment(ticketId, req.user!.id, body);
      res.status(201).json(comment);
    } catch (error) {
      if (error instanceof InvalidCommentError) {
        return res.status(400).json({ error: error.message });
      }
      if (error instanceof TicketNotFoundError) {
        return res.status(404).json({ error: "Ticket not found" });
      }
      throw error;
    }
  },
};
