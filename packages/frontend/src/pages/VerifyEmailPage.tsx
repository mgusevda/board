import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { verifyEmail } from "../api/auth";
import { AuthCard } from "../components/AuthCard";
import { ResendVerificationForm } from "../components/ResendVerificationForm";

type Status = "loading" | "success" | "error";

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      return;
    }
    verifyEmail(token)
      .then(() => setStatus("success"))
      .catch(() => setStatus("error"));
  }, [token]);

  return (
    <div className="auth-page">
      <AuthCard title="Email verification">
        {status === "loading" && (
          <p className="verify-result">Verifying…</p>
        )}

        {status === "success" && (
          <div className="verify-result">
            <div className="verify-icon">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="11" stroke="#1a1a1a" strokeWidth="1.5" />
                <path
                  d="M7 12.5l3 3 7-7"
                  stroke="#1a1a1a"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <h2>Email verified</h2>
            <p className="auth-card__subtitle">Your account is ready to use.</p>
            <Link className="button button--primary" to="/login">
              Continue to login
            </Link>
          </div>
        )}

        {status === "error" && (
          <div>
            <p className="field-error">Expired or invalid link</p>
            <ResendVerificationForm />
          </div>
        )}
      </AuthCard>
    </div>
  );
}
