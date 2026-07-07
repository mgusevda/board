import { Request, Response } from "express";
import { env } from "../../config/env";
import {
  authService,
  EmailAlreadyInUseError,
  EmailNotVerifiedError,
  InvalidCredentialsError,
  InvalidOrExpiredTokenError,
  WeakPasswordError,
} from "./auth.service";

const AUTH_COOKIE_NAME = "board_token";
const AUTH_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function setAuthCookie(res: Response, token: string): void {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: "lax",
    maxAge: AUTH_COOKIE_MAX_AGE_MS,
    path: "/",
  });
}

export const authController = {
  async signup(req: Request, res: Response) {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
      return res.status(400).json({ error: "email and password are required" });
    }
    try {
      await authService.signup(email, password);
      res.status(201).json({ message: "Check your email to verify your account" });
    } catch (error) {
      if (error instanceof WeakPasswordError) {
        return res.status(400).json({ error: error.message });
      }
      if (error instanceof EmailAlreadyInUseError) {
        return res.status(409).json({ error: "Email is already in use" });
      }
      throw error;
    }
  },

  async login(req: Request, res: Response) {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
      return res.status(400).json({ error: "email and password are required" });
    }
    try {
      const token = await authService.login(email, password);
      setAuthCookie(res, token);
      res.json({ message: "Logged in" });
    } catch (error) {
      if (error instanceof InvalidCredentialsError) {
        return res.status(401).json({ error: "Invalid email or password" });
      }
      if (error instanceof EmailNotVerifiedError) {
        return res
          .status(403)
          .json({ error: "Email not verified", code: "EMAIL_NOT_VERIFIED" });
      }
      throw error;
    }
  },

  async logout(_req: Request, res: Response) {
    res.clearCookie(AUTH_COOKIE_NAME, { path: "/" });
    res.json({ message: "Logged out" });
  },

  async verifyEmail(req: Request, res: Response) {
    const { token } = req.body ?? {};
    if (!token) {
      return res.status(400).json({ error: "token is required" });
    }
    try {
      await authService.verifyEmail(token);
      res.json({ message: "Email verified" });
    } catch (error) {
      if (error instanceof InvalidOrExpiredTokenError) {
        return res
          .status(400)
          .json({ error: "Invalid or expired verification token" });
      }
      throw error;
    }
  },

  async resendVerification(req: Request, res: Response) {
    const { email } = req.body ?? {};
    if (!email) {
      return res.status(400).json({ error: "email is required" });
    }
    await authService.resendVerification(email);
    res.json({
      message: "If an account exists for that email, a verification link has been sent",
    });
  },

  async me(req: Request, res: Response) {
    res.json({ user: req.user });
  },
};
