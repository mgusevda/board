import { FormEvent, useState } from "react";
import { resendVerification } from "../api/auth";

type Status = "idle" | "submitting" | "sent" | "error";

export function ResendVerificationForm({
  initialEmail = "",
}: {
  initialEmail?: string;
}) {
  const [email, setEmail] = useState(initialEmail);
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("submitting");
    try {
      await resendVerification(email);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <p className="field-success">
        If an account exists for that email, a verification link has been sent.
      </p>
    );
  }

  return (
    <form className="resend-form" onSubmit={handleSubmit}>
      <label className="field">
        <span className="field__label">Email</span>
        <input
          type="email"
          required
          placeholder="name@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>
      {status === "error" && (
        <p className="field-error">Something went wrong. Please try again.</p>
      )}
      <button
        type="submit"
        className="button button--secondary"
        disabled={status === "submitting"}
      >
        {status === "submitting" ? "Sending…" : "Resend email"}
      </button>
    </form>
  );
}
