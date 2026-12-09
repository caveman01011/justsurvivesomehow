import { useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { db, save } from "../../data/db.js";

const SAFETIES = [
  { value: "unknown", label: "Unknown" },
  { value: "edible", label: "Edible" },
  { value: "needs_preparation", label: "Prepare first" },
  { value: "toxic", label: "Toxic" },
];

// Review user suggestions: set the safety, then approve or reject
// (PUT /api/resources/:id then PUT /api/resources/:id/status in phase 11).
function AdminSuggestions() {
  const { users } = useAuth();
  const [resources, setResources] = useState(db.resources);
  // The safety picked for each suggestion, by id, before approving.
  const [safety, setSafety] = useState({});

  const pending = resources.filter((r) => r.status === "pending");

  const userName = (id) => users.find((u) => u._id === id)?.name || "Unknown user";
  const regionName = (id) => db.regions.find((r) => r._id === id)?.name || "?";

  function decide(resource, status) {
    const chosen = safety[resource._id] || "unknown";
    if (status === "approved" && resource.type !== "material" && chosen === "unknown") {
      if (!window.confirm("Publish it with safety still unknown?")) return;
    }
    const next = resources.map((r) =>
      r._id === resource._id
        ? { ...r, status, safety: resource.type === "material" ? "unknown" : chosen }
        : r
    );
    save("resources", next);
    setResources(next);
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

      {pending.length === 0 ? (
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
                By {userName(r.submittedBy)} · {r.regions.map(regionName).join(", ")} ·{" "}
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
