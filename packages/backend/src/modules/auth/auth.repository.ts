import { pool } from "../../db";

export interface User {
  id: number;
  email: string;
  password_hash: string;
  email_verified_at: string | null;
  created_at: string;
}

export interface VerificationToken {
  id: number;
  user_id: number;
  token_hash: string;
  expires_at: string;
  consumed_at: string | null;
  created_at: string;
}

export const authRepository = {
  async findUserByEmail(email: string): Promise<User | null> {
    const result = await pool.query<User>(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );
    return result.rows[0] ?? null;
  },

  async findUserById(id: number): Promise<User | null> {
    const result = await pool.query<User>(
      "SELECT * FROM users WHERE id = $1",
      [id]
    );
    return result.rows[0] ?? null;
  },

  async createUser(email: string, passwordHash: string): Promise<User> {
    const result = await pool.query<User>(
      "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING *",
      [email, passwordHash]
    );
    return result.rows[0];
  },

  async markEmailVerified(userId: number): Promise<void> {
    await pool.query(
      "UPDATE users SET email_verified_at = now() WHERE id = $1",
      [userId]
    );
  },

  async createVerificationToken(
    userId: number,
    tokenHash: string,
    expiresAt: Date
  ): Promise<VerificationToken> {
    const result = await pool.query<VerificationToken>(
      `INSERT INTO email_verification_tokens (user_id, token_hash, expires_at)
       VALUES ($1, $2, $3) RETURNING *`,
      [userId, tokenHash, expiresAt]
    );
    return result.rows[0];
  },

  async findValidTokenByHash(
    tokenHash: string
  ): Promise<VerificationToken | null> {
    const result = await pool.query<VerificationToken>(
      `SELECT * FROM email_verification_tokens
       WHERE token_hash = $1 AND consumed_at IS NULL AND expires_at > now()`,
      [tokenHash]
    );
    return result.rows[0] ?? null;
  },

  async consumeToken(id: number): Promise<void> {
    await pool.query(
      "UPDATE email_verification_tokens SET consumed_at = now() WHERE id = $1",
      [id]
    );
  },

  async invalidateActiveTokensForUser(userId: number): Promise<void> {
    await pool.query(
      `UPDATE email_verification_tokens SET consumed_at = now()
       WHERE user_id = $1 AND consumed_at IS NULL`,
      [userId]
    );
  },
};
