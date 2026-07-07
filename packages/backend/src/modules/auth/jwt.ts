import jwt from "jsonwebtoken";
import { env } from "../../config/env";

export interface AuthTokenPayload {
  sub: string;
  email: string;
}

export const signAuthToken = (payload: AuthTokenPayload): string =>
  jwt.sign(payload, env.jwtSecret, { expiresIn: "7d" });

export const verifyAuthToken = (token: string): AuthTokenPayload =>
  jwt.verify(token, env.jwtSecret) as AuthTokenPayload;
