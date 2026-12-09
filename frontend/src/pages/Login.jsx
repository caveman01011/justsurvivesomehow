import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth.js";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Controlled form: each field's value lives in state (chapter 2).
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  // useRef: put the cursor in the email field when the page opens.
  const emailRef = useRef(null);
  useEffect(() => {
    emailRef.current.focus();
  }, []);

  // POST /api/users/login through AuthProvider; the token is kept there.
  async function handleSubmit(event) {
    event.preventDefault();
    setSending(true);
    const result = await login(email, password);
    setSending(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    // Back to the page they were sent away from, otherwise the dashboard
    // that matches their role.
    const from = location.state?.from;
    const home = result.user.role === "admin" ? "/admin" : "/dashboard";
    navigate(from || home, { replace: true });
  }

  return (
    <div className="auth-page">
      <form className="auth-card jss-card" onSubmit={handleSubmit}>
        <h1 className="auth-card__title">Log in</h1>

        <label className="form-field">
          <span>Email</span>
          <input
            ref={emailRef}
            type="email"
            className="jss-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </label>

        <label className="form-field">
          <span>Password</span>
          <input
            type="password"
            className="jss-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </label>

        {error && <p className="form-error">{error}</p>}

        <button
          type="submit"
          className="jss-btn jss-btn--ember"
          disabled={!email || !password || sending}
        >
          {sending ? "Logging in..." : "Log in"}
        </button>

        <p className="auth-card__switch">
          No account yet? <Link to="/register">Create one</Link>
        </p>
        <p className="auth-card__hint">
          Demo: sam@jss.test / sam123, or admin@jss.test / admin123
        </p>
      </form>
    </div>
  );
}

export default Login;
