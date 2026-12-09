import { useState } from "react";
import { Link } from "react-router";
import { db, save } from "../../data/db.js";

const MAX_SHELTERS = 5; // five item rule
const TYPE_LABELS = { temporary: "Temporary", semi_permanent: "Semi-permanent", permanent: "Permanent" };

function AdminShelters() {
  const [shelters, setShelters] = useState(db.shelters);

  function handleDelete(shelter) {
    if (!window.confirm(`Delete "${shelter.name}"?`)) return;
    const next = shelters.filter((s) => s._id !== shelter._id);
    save("shelters", next);
    setShelters(next);
  }

  const full = shelters.length >= MAX_SHELTERS;

  return (
    <div>
      <div className="page-head page-head--row">
        <div>
          <p className="overline">Dataset</p>
          <h1>Shelters</h1>
          <p className="page-head__lead">
            {shelters.length} of {MAX_SHELTERS} shelters.
          </p>
        </div>
        {full ? (
          <span className="hand-note">Delete one to add another.</span>
        ) : (
          <Link to="/admin/shelters/new" className="jss-btn jss-btn--ember">
            New shelter
          </Link>
        )}
      </div>

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Type</th>
              <th>Difficulty</th>
              <th>Build time</th>
              <th>Sleeps</th>
              <th>Regions</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {shelters.map((s) => (
              <tr key={s._id}>
                <td>
                  <Link to={`/shelters/${s._id}`}>{s.name}</Link>
                </td>
                <td>{TYPE_LABELS[s.type]}</td>
                <td>
                  <span className={`difficulty difficulty--${s.difficulty}`}>{s.difficulty}</span>
                </td>
                <td>{s.buildHours} h</td>
                <td>{s.capacity}</td>
                <td>{s.regions.length}</td>
                <td className="admin-table__actions">
                  <Link to={`/admin/shelters/${s._id}/edit`} className="filter-chip">
                    Edit
                  </Link>
                  <button type="button" className="filter-chip filter-chip--danger" onClick={() => handleDelete(s)}>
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

export default AdminShelters;
