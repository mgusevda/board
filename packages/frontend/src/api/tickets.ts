import { request } from "./client";

export type TicketType = "bug" | "feature" | "fix";
export type TicketState =
  | "new"
  | "ready_for_implementation"
  | "in_progress"
  | "ready_for_acceptance"
  | "done";

export interface Ticket {
  id: number;
  team_id: number;
  epic_id: number | null;
  type: TicketType;
  state: TicketState;
  title: string;
  body: string;
  created_by: number;
  created_by_email: string;
  created_at: string;
  modified_at: string;
}

export interface CreateTicketInput {
  team_id: number;
  epic_id: number | null;
  type: TicketType;
  title: string;
  body: string;
}

export interface UpdateTicketInput {
  team_id?: number;
  epic_id?: number | null;
  type?: TicketType;
  state?: TicketState;
  title?: string;
  body?: string;
}

export const fetchTickets = (teamId: number): Promise<Ticket[]> =>
  request<Ticket[]>(`/api/tickets?teamId=${teamId}`);

export const fetchTicket = (id: number): Promise<Ticket> =>
  request<Ticket>(`/api/tickets/${id}`);

export const createTicket = (input: CreateTicketInput): Promise<Ticket> =>
  request<Ticket>("/api/tickets", {
    method: "POST",
    body: JSON.stringify(input),
  });

export const updateTicket = (id: number, input: UpdateTicketInput): Promise<Ticket> =>
  request<Ticket>(`/api/tickets/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });

export const deleteTicket = (id: number): Promise<void> =>
  request<void>(`/api/tickets/${id}`, { method: "DELETE" });
