import { useState } from "react";
import { apiFetch } from "../../api.js";
import { useFetch } from "../../hooks/useFetch.js";
import Loader from "../../components/Loader.jsx";

const SAFETIES = [
  { value: "unknown", label: "Unknown" },
  { value: "edible", label: "Edible" },
  { value: "needs_preparation", label: "Prepare first" },
  { value: "toxic", label: "Toxic" },
];

// Review user suggestions: set the safety, then approve or reject
// (PUT /api/resources/:id, then PUT /api/resources/:id/status).
function AdminSuggestions() {
  // GET /api/resources/pending: author and regions are populated.
  const { data, loading, error: loadError, setData } = useFetch("/resources/pending");
  const pending = data || [];
  // The safety picked for each suggestion, by id, before approving.
  const [safety, setSafety] = useState({});
  const [error, setError] = useState(null);

  async function decide(resource, status) {
    const chosen = safety[resource._id] || "unknown";
    if (status === "approved" && resource.type !== "material" && chosen === "unknown") {
      if (!window.confirm("Publish it with safety still unknown?")) return;
    }
    try {
      // Safety first, so the resource is never public with the wrong label.
      if (status === "approved" && resource.type !== "material") {
        await apiFetch(`/resources/${resource._id}`, { method: "PUT", body: { safety: chosen } });
      }
      await apiFetch(`/resources/${resource._id}/status`, { method: "PUT", body: { status } });
      // No longer pending: it leaves this list.
      setData(pending.filter((r) => r._id !== resource._id));
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-head">
        <p className="overline">Safety review</p>
        <h1>Suggestions</h1>
        <p className="page-head__lead">
          A suggestion stays hidden until you approve it. Check the safety first: a plant
          wrongly marked edible can poison someone.
        </p>
      </div>

      {error && <p className="form-error">{error}</p>}

      {loading || loadError ? (
        <Loader error={loadError} />
      ) : pending.length === 0 ? (
        <p className="empty-state">No suggestion waiting. All caught up.</p>
      ) : (
        <ul className="review-list">
          {pending.map((r) => (
            <li key={r._id} className="jss-card review-card">
              <div className="review-card__head">
                <h2 className="jss-card__title">{r.name}</h2>
                <div className="tag-row">
                  <span className="jss-tag">{r.type}</span>
                  {r.foodCategory && <span className="jss-tag">{r.foodCategory}</span>}
                  {r.animalGroup && <span className={`group-tag group-tag--${r.animalGroup}`}>{r.animalGroup}</span>}
                </div>
              </div>
              <p className="review-card__meta">
                By {r.submittedBy?.name || "Unknown user"} · {r.regions.map((g) => g.name).join(", ")} ·{" "}
                {r.createdAt.slice(0, 10)}
              </p>
              <p>{r.description}</p>
              {r.usage && (
                <p>
                  <strong>Use:</strong> {r.usage}
                </p>
              )}

              <div className="form-actions">
                {r.type !== "material" && (
                  <label className="form-field review-card__safety">
                    <span>Safety</span>
                    <select
                      className="jss-input"
                      value={safety[r._id] || "unknown"}
                      onChange={(e) => setSafety({ ...safety, [r._id]: e.target.value })}
                    >
                      {SAFETIES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <button type="button" className="jss-btn jss-btn--ember" onClick={() => decide(r, "approved")}>
                  Approve
                </button>
                <button type="button" className="jss-btn" onClick={() => decide(r, "rejected")}>
                  Reject
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default AdminSuggestions;
