import { useState } from "react";
import { GraduationCap, AlertCircle } from "lucide-react";
import api from "../api/axios";

export default function Register({ onSwitchToLogin }) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const payload = Object.fromEntries(data.entries());

    if (payload.password !== payload.confirmPassword) {
      return setError("Error: Passwords do not match.");
    }

    setLoading(true);
    setError("");

    try {
      await api.post("/auth/register", {
        firstName: payload.firstName,
        lastName: payload.lastName || undefined,
        email: payload.email,
        password: payload.password,
      });
      alert("Account created successfully! Please log in.");
      onSwitchToLogin();
    } catch (err) {
      const msg =
        err.response?.data?.details?.[0]?.message ||
        err.response?.data?.message ||
        "Registration failed.";
      setError(`Error: ${msg}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <section className="login-intro">
        <div className="login-brand">
          <span className="brand-symbol">
            <GraduationCap size={26} />
          </span>
          <span>SMRS</span>
        </div>
        <div className="intro-copy">
          <p className="eyebrow">JOIN THE PORTAL</p>
          <h1>Start your academic journey today.</h1>
        </div>
      </section>
      <section className="login-panel">
        <form
          className="login-card"
          onSubmit={submit}
          noValidate
          aria-invalid="true"
          aria-describedby
        >
          <div className="mobile-login-brand">
            <GraduationCap /> SMRS
          </div>
          <p className="eyebrow blue-text">NEW STUDENT</p>
          <h2>Create an account</h2>

          {error && (
            <div className="alert error" role="alert">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          <label htmlFor="reg-first">First Name *</label>
          <input
            id="reg-first"
            name="firstName"
            required
            placeholder="e.g. Owen"
          />

          <label htmlFor="reg-last">Last Name (Optional)</label>
          <input id="reg-last" name="lastName" placeholder="e.g. Swillimba" />

          <label htmlFor="reg-email">Email Address *</label>
          <input
            id="reg-email"
            name="email"
            type="email"
            required
            placeholder="you@example.com"
          />

          <label htmlFor="reg-pass">Password *</label>
          <input
            id="reg-pass"
            name="password"
            type="password"
            required
            placeholder="Min. 8 characters"
          />

          <label htmlFor="reg-confirm">Confirm Password *</label>
          <input
            id="reg-confirm"
            name="confirmPassword"
            type="password"
            required
            placeholder="Retype password"
          />

          <button
            className="primary-btn full-btn"
            type="submit"
            disabled={loading}
            style={{ marginTop: "20px" }}
          >
            {loading ? "Creating account..." : "Register"}
          </button>

          <p className="login-hint">
            Already have an account?{" "}
            <button
              type="button"
              onClick={onSwitchToLogin}
              style={{
                background: "none",
                border: "none",
                color: "#0B5CAD",
                textDecoration: "underline",
                cursor: "pointer",
                padding: 0,
              }}
            >
              Sign in
            </button>
          </p>
        </form>
      </section>
    </div>
  );
}
