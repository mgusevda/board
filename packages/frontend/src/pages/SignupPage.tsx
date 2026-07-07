import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { ApiError, signup } from "../api/auth";
import { AuthCard } from "../components/AuthCard";

type Status = "idle" | "submitting" | "error" | "success";

const MIN_PASSWORD_LENGTH = 8;

export function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (password.length < MIN_PASSWORD_LENGTH) {
      setErrorMessage(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
      setStatus("error");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match");
      setStatus("error");
      return;
    }

    setStatus("submitting");
    try {
      await signup(email, password);
      setStatus("success");
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError ? error.message : "Something went wrong"
      );
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="auth-page">
        <AuthCard title="Create account">
          <p className="field-success">
            Check your email to verify your account.
          </p>
          <Link className="link-button" to="/login">
            Already registered? Log in →
          </Link>
        </AuthCard>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <AuthCard title="Create account" subtitle="Email verification is required.">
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
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          <label className="field">
            <span className="field__label">Confirm password</span>
            <input
              type="password"
              required
              placeholder="********"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </label>
          {status === "error" && <p className="field-error">{errorMessage}</p>}
          <button
            type="submit"
            className="button button--primary"
            disabled={status === "submitting"}
          >
            {status === "submitting" ? "Signing up…" : "Sign up"}
          </button>
        </form>
        <Link className="link-button" to="/login">
          Already registered? Log in →
        </Link>
      </AuthCard>
    </div>
  );
}
