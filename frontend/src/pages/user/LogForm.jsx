import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import { useAuth } from "../../hooks/useAuth.js";
import { add, TYPE_LABELS, STAGES, STAGE_LABELS } from "../../store/journalSlice.js";
import { db } from "../../data/db.js";

// Which items each journal type can point to, limited to the user's region.
// shelter -> shelters; crop -> growable plants; livestock -> raisable animals;
// hunt_fish -> huntable animals; note -> nothing.
function itemsFor(type, regionId) {
  const inRegion = (item) => item.regions.includes(regionId);
  if (type === "shelter") return db.shelters.filter(inRegion);
  // Resources must be approved: pending suggestions are not in the guide yet.
  const resources = db.resources.filter((r) => r.status === "approved");
  if (type === "crop") return resources.filter((r) => inRegion(r) && r.growable);
  if (type === "livestock") return resources.filter((r) => inRegion(r) && r.raisable);
  if (type === "hunt_fish") {
    return resources.filter((r) => inRegion(r) && r.animalGroup === "huntable");
  }
  return [];
}

const EMPTY = {
  type: "crop",
  item: "",
  title: "",
  quantity: 1,
  stage: "start",
  remindAt: "",
  notes: "",
};

function LogForm() {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState(null);

  const items = useMemo(() => itemsFor(form.type, user.region), [form.type, user.region]);

  function handleChange(event) {
    const { name, value } = event.target;
    // A new type means a new item list: clear the chosen item.
    if (name === "type") {
      setForm({ ...form, type: value, item: "" });
    } else {
      setForm({ ...form, [name]: value });
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (form.type !== "note" && !form.item) {
      setError("Pick what this entry is about.");
      return;
    }
    if (Number(form.quantity) < 0) {
      setError("The quantity can't be negative.");
      return;
    }

    // Default title: the item's name, e.g. "Barley".
    const item = items.find((i) => i._id === form.item);
    const title = form.title.trim() || (item ? item.name : "");
    if (!title) {
      setError("Give the entry a title.");
      return;
    }

    dispatch(
      add({
        user: user._id,
        region: user.region,
        type: form.type,
        shelter: form.type === "shelter" ? form.item : null,
        resource: form.type !== "shelter" && form.type !== "note" ? form.item : null,
        title,
        quantity: Number(form.quantity),
        stage: form.stage,
        remindAt: form.remindAt || null,
        notes: form.notes.trim(),
      })
    );
    navigate("/dashboard/journal");
  }

  return (
    <form className="jss-card log-form" onSubmit={handleSubmit}>
      <h1 className="jss-card__title">New journal entry</h1>

      <label className="form-field">
        <span>Type</span>
        <select name="type" className="jss-input" value={form.type} onChange={handleChange}>
          {Object.entries(TYPE_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>

      {form.type !== "note" && (
        <label className="form-field">
          <span>{form.type === "shelter" ? "Shelter" : "Plant or animal"}</span>
          <select name="item" className="jss-input" value={form.item} onChange={handleChange}>
            <option value="">Choose from your region</option>
            {items.map((i) => (
              <option key={i._id} value={i._id}>
                {i.name}
              </option>
            ))}
          </select>
          {items.length === 0 && <small className="form-hint">Nothing of this kind in your region.</small>}
        </label>
      )}

      <label className="form-field">
        <span>Title</span>
        <input
          name="title"
          className="jss-input"
          value={form.title}
          onChange={handleChange}
          placeholder="Leave empty to use the item's name"
        />
      </label>

      <div className="form-row">
        <label className="form-field">
          <span>Quantity</span>
          <input
            name="quantity"
            type="number"
            min="0"
            className="jss-input"
            value={form.quantity}
            onChange={handleChange}
          />
        </label>

        <label className="form-field">
          <span>Stage</span>
          <select name="stage" className="jss-input" value={form.stage} onChange={handleChange}>
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {STAGE_LABELS[s]}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field">
          <span>Reminder</span>
          <input
            name="remindAt"
            type="date"
            className="jss-input"
            value={form.remindAt}
            onChange={handleChange}
          />
        </label>
      </div>

      <label className="form-field">
        <span>Notes</span>
        <textarea name="notes" rows="3" className="jss-input" value={form.notes} onChange={handleChange} />
      </label>

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="submit" className="jss-btn jss-btn--ember">
          Save entry
        </button>
        <button type="button" className="jss-btn" onClick={() => navigate(-1)}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default LogForm;
