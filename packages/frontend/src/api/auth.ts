import { request } from "./client";

export { ApiError } from "./client";

export interface CurrentUser {
  id: number;
  email: string;
}

export const signup = (email: string, password: string) =>
  request<{ message: string }>("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

export const login = (email: string, password: string) =>
  request<{ message: string }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

export const logout = () =>
  request<{ message: string }>("/api/auth/logout", { method: "POST" });

export const verifyEmail = (token: string) =>
  request<{ message: string }>("/api/auth/verify-email", {
    method: "POST",
    body: JSON.stringify({ token }),
  });

export const resendVerification = (email: string) =>
  request<{ message: string }>("/api/auth/resend-verification", {
    method: "POST",
    body: JSON.stringify({ email }),
  });

export const me = () => request<{ user: CurrentUser }>("/api/auth/me");
