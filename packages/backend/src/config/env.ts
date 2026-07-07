export const env = {
  port: Number(process.env.PORT ?? 4000),
  databaseUrl:
    process.env.DATABASE_URL ??
    "postgres://board:board@localhost:5432/board",
  jwtSecret: process.env.JWT_SECRET ?? "dev-insecure-secret-change-me",
  cookieSecure: process.env.COOKIE_SECURE === "true",
  appBaseUrl: process.env.APP_BASE_URL ?? "http://localhost:8080",
  tokenTtlHours: Number(process.env.TOKEN_TTL_HOURS ?? 24),
  smtp: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 25),
    secure: process.env.SMTP_SECURE === "true",
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.SMTP_FROM ?? "no-reply@board.local",
  },
};
