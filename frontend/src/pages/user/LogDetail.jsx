import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { useJournal } from "../../hooks/useJournal.js";
import { useFetch } from "../../hooks/useFetch.js";
import { update, remove, selectLoaded, TYPE_LABELS, STAGES, STAGE_LABELS } from "../../store/journalSlice.js";
import GrowthTimeline from "../../components/GrowthTimeline.jsx";
import Loader from "../../components/Loader.jsx";
import { apiFetch } from "../../api.js";

// PUT /api/logs/:id with some changes; the server answers with the whole
// entry (a new stage is already added to its history), which goes to Redux.
async function saveEntry(dispatch, id, changes) {
  const entry = await apiFetch(`/logs/${id}`, { method: "PUT", body: changes });
  dispatch(update(entry));
}

// Edit form for the fields the owner may change. Its state starts from the
// entry; LogDetail gives it key={entry._id} so it resets for another entry.
function EditEntry({ entry }) {
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    quantity: entry.quantity ?? 0,
    notes: entry.notes || "",
    remindAt: entry.remindAt || "",
    reminderDone: entry.reminderDone,
  });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
    setSaved(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      await saveEntry(dispatch, entry._id, {
        quantity: Math.max(0, Number(form.quantity)),
        notes: form.notes.trim(),
        remindAt: form.remindAt || null,
        // No reminder date means nothing left to do.
        reminderDone: form.remindAt ? form.reminderDone : false,
      });
      setSaved(true);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="jss-card log-form" onSubmit={handleSubmit}>
      <h2 className="jss-card__title">Details</h2>
      <div className="form-row">
        <label className="form-field">
          <span>Quantity</span>
          <input name="quantity" type="number" min="0" className="jss-input" value={form.quantity} onChange={handleChange} />
        </label>
        <label className="form-field">
          <span>Reminder</span>
          <input name="remindAt" type="date" className="jss-input" value={form.remindAt} onChange={handleChange} />
        </label>
      </div>
      {form.remindAt && (
        <label className="form-check">
          <input name="reminderDone" type="checkbox" checked={form.reminderDone} onChange={handleChange} />
          Reminder done
        </label>
      )}
      <label className="form-field">
        <span>Notes</span>
        <textarea name="notes" rows="3" className="jss-input" value={form.notes} onChange={handleChange} />
      </label>
      {error && <p className="form-error">{error}</p>}
      <div className="form-actions">
        <button type="submit" className="jss-btn">
          Save changes
        </button>
        {saved && <span className="hand-note">Saved.</span>}
      </div>
    </form>
  );
}

function LogDetail() {
  const { id } = useParams();
  const entries = useJournal();
  const loaded = useSelector(selectLoaded);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [error, setError] = useState(null);

  // useJournal only holds my entries, so someone else's id is "not found"
  // (the API would answer 403 for it).
  const entry = entries.find((e) => e._id === id);

  // The item the entry points to, for the link (null for a note).
  const path = entry?.shelter ? "shelters" : entry?.resource ? "resources" : null;
  const { data: item } = useFetch(path ? `/${path}/${entry.shelter || entry.resource}` : null);

  if (!entry) {
    return (
      <div>
        <Link to="/dashboard/journal" className="back-link">
          Journal
        </Link>
        {loaded ? <p className="empty-state">Entry not found.</p> : <Loader />}
      </div>
    );
  }

  async function handleStage(stage) {
    if (stage === entry.stage) return;
    try {
      await saveEntry(dispatch, entry._id, { stage });
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }

  // DELETE /api/logs/:id, then drop it from Redux.
  async function handleDelete() {
    if (!window.confirm(`Delete "${entry.title}" from your journal?`)) return;
    try {
      await apiFetch(`/logs/${entry._id}`, { method: "DELETE" });
      dispatch(remove(entry._id));
      navigate("/dashboard/journal");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <article>
      <Link to="/dashboard/journal" className="back-link">
        Journal
      </Link>

      <div className="page-head">
        <p className="overline">
          {TYPE_LABELS[entry.type]} · {entry.actionDate}
        </p>
        <h1>{entry.title}</h1>
        {path && item && (
          <p className="page-head__lead">
            <Link to={`/${path}/${item._id}`}>{item.name}</Link>
          </p>
        )}
      </div>

      <div className="detail-grid">
        {entry.type !== "note" && (
          <section className="jss-card">
            <h2 className="jss-card__title">Growth</h2>
            <GrowthTimeline history={entry.history} />

            <h3 className="overline dashboard__sub">Move to stage</h3>
            <div className="filter-bar">
              {STAGES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className="filter-chip"
                  aria-pressed={entry.stage === s}
                  onClick={() => handleStage(s)}
                >
                  {STAGE_LABELS[s]}
                </button>
              ))}
            </div>
          </section>
        )}

        <EditEntry key={entry._id} entry={entry} />
      </div>

      {error && <p className="form-error">{error}</p>}
      <button type="button" className="jss-btn jss-btn--danger" onClick={handleDelete}>
        Delete entry
      </button>
    </article>
  );
}

export default LogDetail;
