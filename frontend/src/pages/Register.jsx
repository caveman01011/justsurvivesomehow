import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth.js";
import { useFetch } from "../hooks/useFetch.js";

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const { data: regions } = useFetch("/regions");

  // One state object for the whole form (chapter 2, "Inscription").
  const [form, setForm] = useState({ name: "", email: "", password: "", region: "" });
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  // One handler for every field: the input's name picks the key to update.
  function handleChange(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
  }

  // POST /api/users/register: the server hashes the password and forces role "user".
  async function handleSubmit(event) {
    event.preventDefault();
    if (form.password.length < 6) {
      setError("The password needs at least 6 characters.");
      return;
    }
    setSending(true);
    const message = await register(form);
    setSending(false);
    if (message) {
      setError(message);
      return;
    }
    navigate("/dashboard", { replace: true });
  }

  const complete = form.name && form.email && form.password && form.region;

  return (
    <div className="auth-page">
      <form className="auth-card jss-card" onSubmit={handleSubmit}>
        <h1 className="auth-card__title">Create an account</h1>

        <label className="form-field">
          <span>Name</span>
          <input name="name" className="jss-input" value={form.name} onChange={handleChange} />
        </label>

        <label className="form-field">
          <span>Email</span>
          <input
            name="email"
            type="email"
            className="jss-input"
            value={form.email}
            onChange={handleChange}
          />
        </label>

        <label className="form-field">
          <span>Password</span>
          <input
            name="password"
            type="password"
            className="jss-input"
            value={form.password}
            onChange={handleChange}
          />
          {form.password.length > 0 && form.password.length < 6 && (
            <small className="form-hint">Too short</small>
          )}
        </label>

        <label className="form-field">
          <span>Your region</span>
          <select name="region" className="jss-input" value={form.region} onChange={handleChange}>
            <option value="">Choose a region</option>
            {(regions || []).map((r) => (
              <option key={r._id} value={r._id}>
                {r.name}
              </option>
            ))}
          </select>
        </label>

        {error && <p className="form-error">{error}</p>}

        <button type="submit" className="jss-btn jss-btn--ember" disabled={!complete || sending}>
          Create my account
        </button>

        <p className="auth-card__switch">
          Already have one? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}

export default Register;
