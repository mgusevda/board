import { request } from "./client";

export interface Comment {
  id: number;
  ticket_id: number;
  author_id: number;
  author_email: string;
  body: string;
  created_at: string;
}

export const fetchComments = (ticketId: number): Promise<Comment[]> =>
  request<Comment[]>(`/api/tickets/${ticketId}/comments`);

export const addComment = (ticketId: number, body: string): Promise<Comment> =>
  request<Comment>(`/api/tickets/${ticketId}/comments`, {
    method: "POST",
    body: JSON.stringify({ body }),
  });
