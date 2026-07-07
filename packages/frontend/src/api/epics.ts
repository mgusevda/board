import { request } from "./client";

export interface Epic {
  id: number;
  team_id: number;
  title: string;
  description: string | null;
  created_at: string;
  updated_at: string;
  ticket_count: number;
}

export const fetchEpics = (teamId: number): Promise<Epic[]> =>
  request<Epic[]>(`/api/epics?teamId=${teamId}`);

export const createEpic = (
  teamId: number,
  title: string,
  description: string | null
): Promise<Epic> =>
  request<Epic>("/api/epics", {
    method: "POST",
    body: JSON.stringify({ team_id: teamId, title, description }),
  });

export const renameEpic = (
  id: number,
  title: string,
  description: string | null
): Promise<Epic> =>
  request<Epic>(`/api/epics/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ title, description }),
  });

export const deleteEpic = (id: number): Promise<void> =>
  request<void>(`/api/epics/${id}`, { method: "DELETE" });
