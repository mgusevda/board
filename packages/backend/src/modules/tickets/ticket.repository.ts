import { pool } from "../../db";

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

export interface TicketFilters {
  teamId?: number;
  state?: string;
  epicId?: number;
}

export interface CreateTicketInput {
  teamId: number;
  epicId: number | null;
  type: string;
  title: string;
  body: string;
  createdBy: number;
}

export interface TicketFieldUpdates {
  team_id?: number;
  epic_id?: number | null;
  type?: string;
  state?: string;
  title?: string;
  body?: string;
}

export const ticketRepository = {
  async findAll(filters: TicketFilters = {}): Promise<Ticket[]> {
    const conditions: string[] = [];
    const values: unknown[] = [];

    if (filters.teamId !== undefined) {
      values.push(filters.teamId);
      conditions.push(`t.team_id = $${values.length}`);
    }
    if (filters.state !== undefined) {
      values.push(filters.state);
      conditions.push(`t.state = $${values.length}`);
    }
    if (filters.epicId !== undefined) {
      values.push(filters.epicId);
      conditions.push(`t.epic_id = $${values.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const result = await pool.query<Ticket>(
      `SELECT t.*, u.email AS created_by_email
       FROM tickets t
       JOIN users u ON u.id = t.created_by
       ${where}
       ORDER BY t.created_at DESC`,
      values
    );
    return result.rows;
  },

  async findById(id: number): Promise<Ticket | null> {
    const result = await pool.query<Ticket>(
      `SELECT t.*, u.email AS created_by_email
       FROM tickets t
       JOIN users u ON u.id = t.created_by
       WHERE t.id = $1`,
      [id]
    );
    return result.rows[0] ?? null;
  },

  async create(input: CreateTicketInput): Promise<Ticket> {
    const result = await pool.query<Ticket>(
      `INSERT INTO tickets (team_id, epic_id, type, title, body, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *, (SELECT email FROM users WHERE id = created_by) AS created_by_email`,
      [input.teamId, input.epicId, input.type, input.title, input.body, input.createdBy]
    );
    return result.rows[0];
  },

  async update(id: number, fields: TicketFieldUpdates): Promise<Ticket> {
    const setClauses: string[] = [];
    const values: unknown[] = [];

    for (const [column, value] of Object.entries(fields)) {
      values.push(value);
      setClauses.push(`${column} = $${values.length}`);
    }
    setClauses.push("modified_at = now()");

    values.push(id);
    const result = await pool.query<Ticket>(
      `UPDATE tickets SET ${setClauses.join(", ")}
       WHERE id = $${values.length}
       RETURNING *, (SELECT email FROM users WHERE id = created_by) AS created_by_email`,
      values
    );
    return result.rows[0];
  },

  async delete(id: number): Promise<void> {
    await pool.query("DELETE FROM tickets WHERE id = $1", [id]);
  },
};
