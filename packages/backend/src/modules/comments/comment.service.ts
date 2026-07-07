import { ticketRepository } from "../tickets/ticket.repository";
import { TicketNotFoundError } from "../tickets/ticket.service";
import { Comment, commentRepository } from "./comment.repository";

export class InvalidCommentError extends Error {}

function normalizeBody(body: string): string {
  const trimmed = (body ?? "").trim();
  if (!trimmed) {
    throw new InvalidCommentError("Comment body must not be empty");
  }
  return trimmed;
}

async function assertTicketExists(ticketId: number): Promise<void> {
  const ticket = await ticketRepository.findById(ticketId);
  if (!ticket) {
    throw new TicketNotFoundError();
  }
}

export const commentService = {
  async listComments(ticketId: number): Promise<Comment[]> {
    await assertTicketExists(ticketId);
    return commentRepository.findAllByTicket(ticketId);
  },

  async addComment(ticketId: number, authorId: number, rawBody: string): Promise<Comment> {
    await assertTicketExists(ticketId);
    const body = normalizeBody(rawBody);
    return commentRepository.create(ticketId, authorId, body);
  },
};
