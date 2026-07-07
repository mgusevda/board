import { pool } from "../../db";

export interface Comment {
  id: number;
  ticket_id: number;
  author_id: number;
  author_email: string;
  body: string;
  created_at: string;
}

export const commentRepository = {
  async findAllByTicket(ticketId: number): Promise<Comment[]> {
    const result = await pool.query<Comment>(
      `SELECT c.*, u.email AS author_email
       FROM comments c
       JOIN users u ON u.id = c.author_id
       WHERE c.ticket_id = $1
       ORDER BY c.created_at ASC`,
      [ticketId]
    );
    return result.rows;
  },

  async create(ticketId: number, authorId: number, body: string): Promise<Comment> {
    const result = await pool.query<Comment>(
      `INSERT INTO comments (ticket_id, author_id, body)
       VALUES ($1, $2, $3)
       RETURNING *, (SELECT email FROM users WHERE id = author_id) AS author_email`,
      [ticketId, authorId, body]
    );
    return result.rows[0];
  },
};
