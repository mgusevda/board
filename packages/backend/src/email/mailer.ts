import nodemailer from "nodemailer";
import { env } from "../config/env";

const transport = env.smtp.host
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth:
        env.smtp.user && env.smtp.pass
          ? { user: env.smtp.user, pass: env.smtp.pass }
          : undefined,
    })
  : null;

export async function sendVerificationEmail(
  to: string,
  verifyUrl: string
): Promise<void> {
  if (!transport) {
    console.warn(
      `SMTP_HOST is not configured; skipping email send. Verification link for ${to}: ${verifyUrl}`
    );
    return;
  }

  try {
    await transport.sendMail({
      from: env.smtp.from,
      to,
      subject: "Verify your email address",
      text: `Verify your email address by visiting: ${verifyUrl}`,
      html: `<p>Verify your email address by clicking the link below:</p><p><a href="${verifyUrl}">${verifyUrl}</a></p>`,
    });
  } catch (error) {
    console.warn(
      `Failed to send verification email to ${to}; verification link: ${verifyUrl}`,
      error
    );
  }
}
