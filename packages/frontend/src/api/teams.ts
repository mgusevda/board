import { request } from "./client";

export interface Team {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
  ticket_count: number;
  epic_count: number;
}

export const fetchTeams = (): Promise<Team[]> => request<Team[]>("/api/teams");

export const createTeam = (name: string): Promise<Team> =>
  request<Team>("/api/teams", {
    method: "POST",
    body: JSON.stringify({ name }),
  });

export const renameTeam = (id: number, name: string): Promise<Team> =>
  request<Team>(`/api/teams/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ name }),
  });

export const deleteTeam = (id: number): Promise<void> =>
  request<void>(`/api/teams/${id}`, { method: "DELETE" });
