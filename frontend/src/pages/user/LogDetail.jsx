import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useDispatch } from "react-redux";
import { useJournal } from "../../hooks/useJournal.js";
import { changeStage, update, remove, TYPE_LABELS, STAGES, STAGE_LABELS } from "../../store/journalSlice.js";
import resources from "../../data/resources.json";
import shelters from "../../data/shelters.json";
import GrowthTimeline from "../../components/GrowthTimeline.jsx";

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

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
    setSaved(false);
  }

  function handleSubmit(event) {
    event.preventDefault();
    dispatch(
      update({
        _id: entry._id,
        changes: {
          quantity: Math.max(0, Number(form.quantity)),
          notes: form.notes.trim(),
          remindAt: form.remindAt || null,
          // No reminder date means nothing left to do.
          reminderDone: form.remindAt ? form.reminderDone : false,
        },
      })
    );
    setSaved(true);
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
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // useJournal only holds my entries, so someone else's id is "not found"
  // (the API answers 403 for it in phase 11).
  const entry = entries.find((e) => e._id === id);

  if (!entry) {
    return (
      <div>
        <Link to="/dashboard/journal" className="back-link">
          Journal
        </Link>
        <p className="empty-state">Entry not found.</p>
      </div>
    );
  }

  // The item the entry points to, for the link.
  const item = entry.shelter
    ? { ...shelters.find((s) => s._id === entry.shelter), path: "shelters" }
    : entry.resource
      ? { ...resources.find((r) => r._id === entry.resource), path: "resources" }
      : null;

  function handleDelete() {
    if (!window.confirm(`Delete "${entry.title}" from your journal?`)) return;
    dispatch(remove(entry._id));
    navigate("/dashboard/journal");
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
        {item && item.name && (
          <p className="page-head__lead">
            <Link to={`/${item.path}/${item._id}`}>{item.name}</Link>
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
                  onClick={() => dispatch(changeStage({ _id: entry._id, stage: s }))}
                >
                  {STAGE_LABELS[s]}
                </button>
              ))}
            </div>
          </section>
        )}

        <EditEntry key={entry._id} entry={entry} />
      </div>

      <button type="button" className="jss-btn jss-btn--danger" onClick={handleDelete}>
        Delete entry
      </button>
    </article>
  );
}

export default LogDetail;
