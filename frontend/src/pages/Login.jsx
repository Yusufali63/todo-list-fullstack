import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { authAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await authAPI.login(form);
      login(data.user, data.token);
      navigate("/dashboard");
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
            <span className="eyebrow light">MAKE ROOM FOR WHAT MATTERS</span>
            <h1>Small steps.<br /><em>Big progress.</em></h1>
            <p>A calmer way to organize your day, keep your focus, and get things done.</p>
          </div>
          <div className="visual-note">
            <span className="note-check">✓</span>
            <span><strong>One thing at a time.</strong><small>Your next step is always clear.</small></span>
          </div>
        </div>
        <div className="visual-orb orb-one" />
        <div className="visual-orb orb-two" />
      </section>

      <section className="auth-panel">
        <div className="auth-form-wrap">
          <div className="mobile-brand"><span className="brand-mark">✓</span> taskflow</div>
          <span className="eyebrow">WELCOME BACK</span>
          <h2>Sign in to your account</h2>
          <p className="form-intro">Pick up where you left off. Your tasks are waiting.</p>

          {error && <div className="alert alert-error" role="alert">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <label htmlFor="email">Email address</label>
            <input id="email" name="email" type="email" placeholder="you@example.com"
              value={form.email} onChange={handleChange} autoComplete="email" required />
            <div className="label-row">
              <label htmlFor="password">Password</label>
            </div>
            <input id="password" name="password" type="password" placeholder="Enter your password"
              value={form.password} onChange={handleChange} autoComplete="current-password" required />
            <button className="button button-primary button-wide" type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"} <span aria-hidden="true">→</span>
            </button>
          </form>

          <p className="auth-switch">New to taskflow? <Link to="/signup">Create an account</Link></p>
          <p className="auth-footnote">Your workspace, your pace.</p>
        </div>
      </section>
    </main>
  );
}

export default Login;
