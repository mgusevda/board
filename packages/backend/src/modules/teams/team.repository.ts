import { pool } from "../../db";

export interface Team {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
  ticket_count: number;
  epic_count: number;
}

const COUNT_COLUMNS = `
  (SELECT COUNT(*)::int FROM tickets tk WHERE tk.team_id = teams.id) AS ticket_count,
  (SELECT COUNT(*)::int FROM epics e WHERE e.team_id = teams.id) AS epic_count
`;

export const teamRepository = {
  async findAll(): Promise<Team[]> {
    const result = await pool.query<Team>(
      `SELECT teams.*, ${COUNT_COLUMNS} FROM teams ORDER BY name ASC`
    );
    return result.rows;
  },

  async findById(id: number): Promise<Team | null> {
    const result = await pool.query<Team>("SELECT * FROM teams WHERE id = $1", [id]);
    return result.rows[0] ?? null;
  },

  async findByNameCaseInsensitive(
    name: string,
    excludeId?: number
  ): Promise<Team | null> {
    const result = await pool.query<Team>(
      excludeId === undefined
        ? "SELECT * FROM teams WHERE lower(name) = lower($1)"
        : "SELECT * FROM teams WHERE lower(name) = lower($1) AND id != $2",
      excludeId === undefined ? [name] : [name, excludeId]
    );
    return result.rows[0] ?? null;
  },

  async create(name: string): Promise<Team> {
    const result = await pool.query<Team>(
      `INSERT INTO teams (name) VALUES ($1) RETURNING *, ${COUNT_COLUMNS}`,
      [name]
    );
    return result.rows[0];
  },

  async rename(id: number, name: string): Promise<Team> {
    const result = await pool.query<Team>(
      `UPDATE teams SET name = $1, updated_at = now() WHERE id = $2 RETURNING *, ${COUNT_COLUMNS}`,
      [name, id]
    );
    return result.rows[0];
  },

  async delete(id: number): Promise<void> {
    await pool.query("DELETE FROM teams WHERE id = $1", [id]);
  },
};
