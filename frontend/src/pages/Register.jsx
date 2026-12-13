import { useState } from "react";
import {
  GraduationCap,
  AlertCircle,
  Eye,
  EyeOff,
  User,
  Mail,
  Lock,
} from "lucide-react";
import api from "../api/axios";

export default function Register({ onSwitchToLogin }) {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Real-time validation state
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Check if passwords match (only show error if user has started typing the confirm password)
  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;
  const showMatchError =
    confirmPassword.length > 0 && password !== confirmPassword;

  async function submit(e) {
    e.preventDefault();

    if (!passwordsMatch) {
      return setError("Error: Please ensure both passwords match.");
    }

    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const payload = Object.fromEntries(formData.entries());

    try {
      await api.post("/auth/register", {
        firstName: payload.firstName,
        lastName: payload.lastName || undefined,
        email: payload.email,
        password: payload.password,
      });
      setSuccess("Account created successfully! Please log in.");
      setTimeout(() => {
        onSwitchToLogin();
      }, 2000);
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
          <p>
            Create an account to access your dashboard, register for courses,
            and manage your student profile.
          </p>
        </div>
      </section>

      <section className="login-panel">
        <form className="login-card" onSubmit={submit} noValidate>
          <div className="mobile-login-brand">
            <GraduationCap /> SMRS
          </div>
          <p className="eyebrow blue-text">NEW STUDENT</p>
          <h2>Create an account</h2>
          <p className="muted">Enter your details below to register.</p>

          {error && (
            <div className="alert error" role="alert">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="alert success" role="alert">
              <AlertCircle size={20} aria-hidden="true" />
              <span>{success}</span>
            </div>
          )}

          <div className="form-grid two-fields">
            <div className="field">
              <label htmlFor="reg-first">First Name *</label>
              <div className="input-icon-wrap">
                <User size={18} className="input-icon" />
                <input
                  id="reg-first"
                  name="firstName"
                  required
                  placeholder="Owen"
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="reg-last">Last Name</label>
              <div className="input-icon-wrap">
                <User size={18} className="input-icon" />
                <input id="reg-last" name="lastName" placeholder="Swillimba" />
              </div>
            </div>
          </div>

          <div className="field">
            <label htmlFor="reg-email">Email Address *</label>
            <div className="input-icon-wrap">
              <Mail size={18} className="input-icon" />
              <input
                id="reg-email"
                name="email"
                type="email"
                required
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="reg-pass">Password *</label>
            <div className="input-icon-wrap">
              <Lock size={18} className="input-icon" />
              <input
                id="reg-pass"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                placeholder="Min. 8 characters"
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingRight: "40px" }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="eye-btn"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="field">
            <label htmlFor="reg-confirm">Confirm Password *</label>
            <div className="input-icon-wrap">
              <Lock size={18} className="input-icon" />
              <input
                id="reg-confirm"
                name="confirmPassword"
                type={showConfirm ? "text" : "password"}
                required
                placeholder="Retype password"
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={{ paddingRight: "40px" }}
                aria-invalid={showMatchError}
                aria-describedby={showMatchError ? "password-error" : undefined}
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="eye-btn"
                aria-label="Toggle confirm password visibility"
              >
                {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {showMatchError && (
              <span
                id="password-error"
                style={{
                  color: "#B42318",
                  fontSize: "16px",
                  marginTop: "6px",
                  display: "block",
                }}
                role="alert"
              >
                Passwords do not match.
              </span>
            )}
          </div>

          <button
            className="primary-btn full-btn"
            type="submit"
            disabled={
              loading ||
              showMatchError ||
              (confirmPassword.length > 0 && !passwordsMatch)
            }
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
