import { NextFunction, Request, Response } from "express";
import { verifyAuthToken } from "../modules/auth/jwt";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.board_token;
  if (!token) {
    return res.status(401).json({ error: "Authentication required" });
  }
  try {
    const payload = verifyAuthToken(token);
    req.user = { id: Number(payload.sub), email: payload.email };
    next();
  } catch {
    return res.status(401).json({ error: "Authentication required" });
  }
}
