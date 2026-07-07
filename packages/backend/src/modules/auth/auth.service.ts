import { env } from "../../config/env";
import { sendVerificationEmail } from "../../email/mailer";
import { authRepository, User } from "./auth.repository";
import { signAuthToken } from "./jwt";
import { hashPassword, verifyPassword } from "./password";
import { generateToken, hashToken } from "./token";

export class InvalidCredentialsError extends Error {}
export class EmailNotVerifiedError extends Error {}
export class EmailAlreadyInUseError extends Error {}
export class WeakPasswordError extends Error {}
export class InvalidOrExpiredTokenError extends Error {}

const MIN_PASSWORD_LENGTH = 8;

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

async function issueAndSendVerificationToken(user: User): Promise<void> {
  const token = generateToken();
  const expiresAt = new Date(
    Date.now() + env.tokenTtlHours * 60 * 60 * 1000
  );
  await authRepository.createVerificationToken(
    user.id,
    hashToken(token),
    expiresAt
  );
  const verifyUrl = `${env.appBaseUrl}/verify-email?token=${token}`;
  await sendVerificationEmail(user.email, verifyUrl);
}

export const authService = {
  async signup(rawEmail: string, password: string): Promise<void> {
    if (password.length < MIN_PASSWORD_LENGTH) {
      throw new WeakPasswordError(
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters`
      );
    }

    const email = normalizeEmail(rawEmail);
    const existing = await authRepository.findUserByEmail(email);
    if (existing) {
      throw new EmailAlreadyInUseError();
    }

    const passwordHash = await hashPassword(password);
    const user = await authRepository.createUser(email, passwordHash);
    await issueAndSendVerificationToken(user);
  },

  async login(rawEmail: string, password: string): Promise<string> {
    const email = normalizeEmail(rawEmail);
    const user = await authRepository.findUserByEmail(email);
    if (!user || !(await verifyPassword(user.password_hash, password))) {
      throw new InvalidCredentialsError();
    }
    if (!user.email_verified_at) {
      throw new EmailNotVerifiedError();
    }
    return signAuthToken({ sub: String(user.id), email: user.email });
  },

  async verifyEmail(token: string): Promise<void> {
    const record = await authRepository.findValidTokenByHash(
      hashToken(token)
    );
    if (!record) {
      throw new InvalidOrExpiredTokenError();
    }
    await authRepository.consumeToken(record.id);
    await authRepository.markEmailVerified(record.user_id);
  },

  async resendVerification(rawEmail: string): Promise<void> {
    const email = normalizeEmail(rawEmail);
    const user = await authRepository.findUserByEmail(email);
    if (!user || user.email_verified_at) {
      return;
    }
    await authRepository.invalidateActiveTokensForUser(user.id);
    await issueAndSendVerificationToken(user);
  },
};
