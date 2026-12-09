import { useMemo, useState } from "react";
import { Link } from "react-router";
import { db, save } from "../../data/db.js";
import SafetyBadge from "../../components/SafetyBadge.jsx";

const TYPES = ["all", "plant", "animal", "material"];
const SAFETIES = ["all", "edible", "needs_preparation", "toxic", "unknown"];
const SAFETY_LABELS = {
  all: "All",
  edible: "Edible",
  needs_preparation: "Prepare first",
  toxic: "Toxic",
  unknown: "Unknown",
};

function AdminResources() {
  const [resources, setResources] = useState(db.resources);
  const [type, setType] = useState("all");
  const [safety, setSafety] = useState("all");
  const [error, setError] = useState(null);

  // Pending suggestions live on their own page.
  const shown = useMemo(
    () =>
      resources
        .filter((r) => r.status !== "pending")
        .filter((r) => type === "all" || r.type === type)
        .filter((r) => safety === "all" || r.safety === safety),
    [resources, type, safety]
  );

  const regionName = (id) => db.regions.find((r) => r._id === id)?.name || "?";

  function handleDelete(resource) {
    // A material still listed in a shelter can't go.
    const usedBy = db.shelters.find((s) => s.materials.some((m) => m.resource === resource._id));
    if (usedBy) {
      setError(`"${resource.name}" is a material of "${usedBy.name}". Remove it there first.`);
      return;
    }
    if (!window.confirm(`Delete "${resource.name}"?`)) return;
    const next = resources.filter((r) => r._id !== resource._id);
    save("resources", next);
    setResources(next);
    setError(null);
  }

  return (
    <div>
      <div className="page-head page-head--row">
        <div>
          <p className="overline">Dataset</p>
          <h1>Resources</h1>
        </div>
        <Link to="/admin/resources/new" className="jss-btn jss-btn--ember">
          New resource
        </Link>
      </div>

      <div className="filter-bar" role="group" aria-label="Filter by type">
        <span className="filter-bar__label">Type</span>
        {TYPES.map((t) => (
          <button key={t} type="button" className="filter-chip filter-chip--climate" aria-pressed={type === t} onClick={() => setType(t)}>
            {t}
          </button>
        ))}
      </div>
      <div className="filter-bar" role="group" aria-label="Filter by safety">
        <span className="filter-bar__label">Safety</span>
        {SAFETIES.map((s) => (
          <button
            key={s}
            type="button"
            className={`filter-chip filter-chip--${s}`}
            aria-pressed={safety === s}
            onClick={() => setSafety(s)}
          >
            {SAFETY_LABELS[s]}
          </button>
        ))}
      </div>

      {error && <p className="form-error">{error}</p>}

      <p className="hand-note">{shown.length} resources</p>
      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Safety</th>
              <th>Regions</th>
              <th>Status</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              // Toxic rows are highlighted (conditional class with &&).
              <tr key={r._id} className={(r.safety === "toxic" && "is-toxic") || undefined}>
                <td>
                  <Link to={`/resources/${r._id}`}>{r.name}</Link>
                </td>
                <td>{r.type}</td>
                <td>{r.type !== "material" && <SafetyBadge safety={r.safety} />}</td>
                <td>{r.regions.map(regionName).join(", ")}</td>
                <td>
                  <span className={`status-tag status-tag--${r.status}`}>{r.status}</span>
                </td>
                <td className="admin-table__actions">
                  <Link to={`/admin/resources/${r._id}/edit`} className="filter-chip">
                    Edit
                  </Link>
                  <button type="button" className="filter-chip filter-chip--danger" onClick={() => handleDelete(r)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminResources;
