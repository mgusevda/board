import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ApiError, login } from "../api/auth";
import { AuthCard } from "../components/AuthCard";
import { ResendVerificationForm } from "../components/ResendVerificationForm";
import { useAuth } from "../auth/AuthContext";

type Status = "idle" | "submitting" | "error" | "unverified";

export function LoginPage() {
  const navigate = useNavigate();
  const { refresh } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus("submitting");
    try {
      await login(email, password);
      await refresh();
      navigate("/", { replace: true });
    } catch (error) {
      if (error instanceof ApiError && error.code === "EMAIL_NOT_VERIFIED") {
        setErrorMessage(error.message);
        setStatus("unverified");
      } else {
        setErrorMessage(
          error instanceof ApiError ? error.message : "Something went wrong"
        );
        setStatus("error");
      }
    }
  }

  return (
    <div className="auth-page">
      <AuthCard title="Log in" subtitle="Use your verified account.">
        <form onSubmit={handleSubmit}>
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
          <label className="field">
            <span className="field__label">Password</span>
            <input
              type="password"
              required
              placeholder="********"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {(status === "error" || status === "unverified") && (
            <p className="field-error">{errorMessage}</p>
          )}
          <button
            type="submit"
            className="button button--primary"
            disabled={status === "submitting"}
          >
            {status === "submitting" ? "Logging in…" : "Log in"}
          </button>
        </form>

        {status === "unverified" && (
          <div className="auth-card__footer">
            <p className="auth-card__hint">Account not verified?</p>
            <ResendVerificationForm initialEmail={email} />
          </div>
        )}

        <Link className="link-button" to="/signup">
          Create an account →
        </Link>
      </AuthCard>
    </div>
  );
}
