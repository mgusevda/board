import { pool } from "../../db";

export interface Epic {
  id: number;
  team_id: number;
  title: string;
  description: string | null;
  created_at: string;
  updated_at: string;
  ticket_count: number;
}

const COUNT_COLUMN = `
  (SELECT COUNT(*)::int FROM tickets tk WHERE tk.epic_id = epics.id) AS ticket_count
`;

export const epicRepository = {
  async findAll(teamId?: number): Promise<Epic[]> {
    const result = await pool.query<Epic>(
      teamId === undefined
        ? `SELECT epics.*, ${COUNT_COLUMN} FROM epics ORDER BY team_id ASC, title ASC`
        : `SELECT epics.*, ${COUNT_COLUMN} FROM epics WHERE team_id = $1 ORDER BY title ASC`,
      teamId === undefined ? [] : [teamId]
    );
    return result.rows;
  },

  async findById(id: number): Promise<Epic | null> {
    const result = await pool.query<Epic>("SELECT * FROM epics WHERE id = $1", [id]);
    return result.rows[0] ?? null;
  },

  async create(
    teamId: number,
    title: string,
    description: string | null
  ): Promise<Epic> {
    const result = await pool.query<Epic>(
      `INSERT INTO epics (team_id, title, description) VALUES ($1, $2, $3) RETURNING *, ${COUNT_COLUMN}`,
      [teamId, title, description]
    );
    return result.rows[0];
  },

  async update(
    id: number,
    title: string,
    description: string | null
  ): Promise<Epic> {
    const result = await pool.query<Epic>(
      `UPDATE epics SET title = $1, description = $2, updated_at = now() WHERE id = $3 RETURNING *, ${COUNT_COLUMN}`,
      [title, description, id]
    );
    return result.rows[0];
  },

  async delete(id: number): Promise<void> {
    await pool.query("DELETE FROM epics WHERE id = $1", [id]);
  },
};
