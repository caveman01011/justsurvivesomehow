import { useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { apiFetch } from "../../api.js";
import { useFetch } from "../../hooks/useFetch.js";
import Loader from "../../components/Loader.jsx";

const FOOD_CATEGORIES = {
  plant: ["fruit", "root", "leaf", "seed", "mushroom"],
  animal: ["game", "fish", "bird", "reptile", "insect"],
};

const STATUS_LABELS = { pending: "Pending", approved: "Approved", rejected: "Rejected" };

const EMPTY = {
  name: "",
  type: "plant",
  description: "",
  usage: "",
  foodCategory: "",
  animalGroup: "",
  image: "",
};

function Suggestions() {
  const { user } = useAuth();
  const { data: region } = useFetch(user.region ? `/regions/${user.region}` : null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  // GET /api/resources/mine: my suggestions with their status, newest first.
  // setData adds a new one at once, without loading the list again.
  const { data, loading, error: loadError, setData } = useFetch("/resources/mine");
  const mine = data || [];

  function handleChange(event) {
    const { name, value } = event.target;
    // A new type clears the fields that only fit the old one.
    if (name === "type") {
      setForm({ ...form, type: value, foodCategory: "", animalGroup: "" });
    } else {
      setForm({ ...form, [name]: value });
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.name.trim() || !form.description.trim()) {
      setError("A name and a description are needed.");
      return;
    }
    if (!user.region) {
      setError("Pick your region in your profile first.");
      return;
    }
    // POST /api/resources/suggestions. The server forces safety "unknown",
    // status "pending" and submittedBy from the token: a user can't publish.
    setSending(true);
    try {
      const suggestion = await apiFetch("/resources/suggestions", {
        method: "POST",
        body: {
          name: form.name.trim(),
          type: form.type,
          regions: [user.region],
          description: form.description.trim(),
          usage: form.usage.trim(),
          foodCategory: form.type === "material" ? null : form.foodCategory || null,
          animalGroup: form.type === "animal" ? form.animalGroup || null : null,
          image: form.image.trim() || null,
        },
      });
      setData([suggestion, ...mine]);
      setForm(EMPTY);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
    setSending(false);
  }

  return (
    <div>
      <div className="page-head">
        <p className="overline">Help the guide grow</p>
        <h1>Suggestions</h1>
        <p className="page-head__lead">
          Know something that lives in {region ? region.name : "your region"}? Suggest it. An
          admin checks it and sets its safety before anyone else can see it.
        </p>
      </div>

      <div className="detail-grid">
        <form className="jss-card log-form" onSubmit={handleSubmit}>
          <h2 className="jss-card__title">New suggestion</h2>

          <div className="form-row">
            <label className="form-field">
              <span>Name</span>
              <input name="name" className="jss-input" value={form.name} onChange={handleChange} />
            </label>
            <label className="form-field">
              <span>Type</span>
              <select name="type" className="jss-input" value={form.type} onChange={handleChange}>
                <option value="plant">Plant</option>
                <option value="animal">Animal</option>
                <option value="material">Material</option>
              </select>
            </label>
          </div>

          {form.type !== "material" && (
            <div className="form-row">
              <label className="form-field">
                <span>Food category</span>
                <select name="foodCategory" className="jss-input" value={form.foodCategory} onChange={handleChange}>
                  <option value="">Not food</option>
                  {FOOD_CATEGORIES[form.type].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              {form.type === "animal" && (
                <label className="form-field">
                  <span>Group</span>
                  <select name="animalGroup" className="jss-input" value={form.animalGroup} onChange={handleChange}>
                    <option value="">Choose</option>
                    <option value="dangerous">Dangerous</option>
                    <option value="huntable">Huntable</option>
                    <option value="livestock">Livestock</option>
                  </select>
                </label>
              )}
            </div>
          )}

          <label className="form-field">
            <span>How to recognise it</span>
            <textarea name="description" rows="3" className="jss-input" value={form.description} onChange={handleChange} />
          </label>
          <label className="form-field">
            <span>How to use or cook it</span>
            <textarea name="usage" rows="2" className="jss-input" value={form.usage} onChange={handleChange} />
          </label>
          <label className="form-field">
            <span>Image URL (optional)</span>
            <input name="image" className="jss-input" value={form.image} onChange={handleChange} />
          </label>

          {error && <p className="form-error">{error}</p>}

          <div className="form-actions">
            <button type="submit" className="jss-btn jss-btn--ember" disabled={sending}>
              Send suggestion
            </button>
          </div>
        </form>

        <section className="jss-card">
          <h2 className="jss-card__title">My suggestions</h2>
          {loading || loadError ? (
            <Loader error={loadError} />
          ) : mine.length === 0 ? (
            <p className="hand-note">You haven't suggested anything yet.</p>
          ) : (
            <ul className="log-list">
              {mine.map((s) => (
                <li key={s._id} className="log-row">
                  <div className="log-row__main">
                    <span className="log-row__title">{s.name}</span>
                    <div className="tag-row">
                      <span className="jss-tag">{s.type}</span>
                      <span className={`status-tag status-tag--${s.status}`}>{STATUS_LABELS[s.status]}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default Suggestions;
