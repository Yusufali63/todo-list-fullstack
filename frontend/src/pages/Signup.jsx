import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { authAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

function Signup() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    try {
      const data = await authAPI.signup(form);
      setMessage(data.message || "Account created. You can now sign in.");
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-layout">
      <section className="auth-visual">
        <div className="visual-content">
          <div className="visual-logo"><span className="brand-mark">✓</span> taskflow</div>
          <div className="visual-copy">
            <span className="eyebrow light">A FRESH START</span>
            <h1>Make today<br /><em>count.</em></h1>
            <p>Bring your plans together and turn them into progress, one task at a time.</p>
          </div>
          <div className="visual-note">
            <span className="note-check">✦</span>
            <span><strong>Clear mind. Clear list.</strong><small>Build a routine that works for you.</small></span>
          </div>
        </div>
        <div className="visual-orb orb-one" />
        <div className="visual-orb orb-two" />
      </section>

      <section className="auth-panel">
        <div className="auth-form-wrap">
          <div className="mobile-brand"><span className="brand-mark">✓</span> taskflow</div>
          <span className="eyebrow">GET STARTED</span>
          <h2>Create your account</h2>
          <p className="form-intro">Set up your space and start organizing your day.</p>

          {error && <div className="alert alert-error" role="alert">{error}</div>}
          {message && <div className="alert alert-success" role="status">{message}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <label htmlFor="name">Full name</label>
            <input id="name" name="name" type="text" placeholder="Your name"
              value={form.name} onChange={handleChange} autoComplete="name" required />
            <label htmlFor="email">Email address</label>
            <input id="email" name="email" type="email" placeholder="you@example.com"
              value={form.email} onChange={handleChange} autoComplete="email" required />
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" placeholder="At least 8 characters"
              value={form.password} onChange={handleChange} autoComplete="new-password"
              minLength={8} required />
            <button className="button button-primary button-wide" type="submit" disabled={loading}>
              {loading ? "Creating account..." : "Create account"} <span aria-hidden="true">→</span>
            </button>
          </form>

          <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
          <p className="auth-footnote">Simple planning starts here.</p>
        </div>
      </section>
    </main>
  );
}

export default Signup;
