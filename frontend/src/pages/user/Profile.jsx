import { useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { useFetch } from "../../hooks/useFetch.js";

function Profile() {
  const { user, changeProfile } = useAuth();
  const [form, setForm] = useState({ name: user.name, region: user.region || "" });
  const [message, setMessage] = useState(null);
  const { data: regions } = useFetch("/regions");

  function handleChange(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
    setMessage(null);
  }

  // PUT /api/users/me through AuthProvider, which keeps the new user.
  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.name.trim() || !form.region) {
      setMessage({ error: true, text: "Name and region are needed." });
      return;
    }
    const error = await changeProfile(form);
    setMessage(error ? { error: true, text: error } : { error: false, text: "Profile saved." });
  }

  return (
    <div>
      <div className="page-head">
        <p className="overline">Your account</p>
        <h1>Profile</h1>
        <p className="page-head__lead">{user.email}</p>
      </div>

      <form className="jss-card log-form profile-form" onSubmit={handleSubmit}>
        <label className="form-field">
          <span>Name</span>
          <input name="name" className="jss-input" value={form.name} onChange={handleChange} />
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
          <small className="form-note">The guide and the new-entry form follow your region.</small>
        </label>

        {message && (
          <p className={message.error ? "form-error" : "form-success"}>{message.text}</p>
        )}

        <div className="form-actions">
          <button type="submit" className="jss-btn jss-btn--ember">
            Save profile
          </button>
        </div>
      </form>
    </div>
  );
}

export default Profile;
