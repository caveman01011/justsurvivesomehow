import { useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { db, save, newId } from "../../data/db.js";

const CLIMATES = ["tropical", "arid", "temperate", "continental", "polar", "mountain"];
const MAX_REGIONS = 5; // five item rule

const EMPTY = {
  name: "",
  continent: "",
  climate: "arid",
  terrain: "",
  description: "",
  latitude: "",
  longitude: "",
  biomes: "",
  image: "",
};

// Region -> form values (biomes as "a, b, c" text, numbers as text).
function toForm(region) {
  return {
    ...EMPTY,
    ...region,
    latitude: region.latitude ?? "",
    longitude: region.longitude ?? "",
    biomes: region.biomes.join(", "),
    image: region.image || "",
  };
}

function AdminRegions() {
  const { users } = useAuth();
  const [regions, setRegions] = useState(db.regions);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null); // null = adding
  const [error, setError] = useState(null);

  function commit(next) {
    save("regions", next);
    setRegions(next);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
  }

  function startEdit(region) {
    setEditingId(region._id);
    setForm(toForm(region));
    setError(null);
  }

  function cancel() {
    setEditingId(null);
    setForm(EMPTY);
    setError(null);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const name = form.name.trim();
    if (!name || !form.continent.trim()) {
      setError("Name and continent are required.");
      return;
    }
    // name is unique in the schema
    if (regions.some((r) => r.name.toLowerCase() === name.toLowerCase() && r._id !== editingId)) {
      setError("A region with this name already exists.");
      return;
    }
    if (!editingId && regions.length >= MAX_REGIONS) {
      setError(`JSS keeps at most ${MAX_REGIONS} regions.`);
      return;
    }

    const values = {
      name,
      continent: form.continent.trim(),
      climate: form.climate,
      terrain: form.terrain.trim(),
      description: form.description.trim(),
      latitude: form.latitude === "" ? null : Number(form.latitude),
      longitude: form.longitude === "" ? null : Number(form.longitude),
      biomes: form.biomes
        .split(",")
        .map((b) => b.trim())
        .filter(Boolean)
        .slice(0, 5),
      image: form.image.trim() || null,
    };

    if (editingId) {
      commit(regions.map((r) => (r._id === editingId ? { ...r, ...values } : r)));
    } else {
      commit([...regions, { _id: newId("reg"), ...values, createdAt: new Date().toISOString() }]);
    }
    cancel();
  }

  function handleDelete(region) {
    // Same rule as DELETE /api/regions/:id: refuse while something uses it.
    const inUse =
      users.some((u) => u.region === region._id) ||
      db.resources.some((r) => r.regions.includes(region._id)) ||
      db.shelters.some((s) => s.regions.includes(region._id));
    if (inUse) {
      setError(`"${region.name}" is still used by users, resources or shelters.`);
      return;
    }
    if (!window.confirm(`Delete the region "${region.name}"?`)) return;
    commit(regions.filter((r) => r._id !== region._id));
    if (editingId === region._id) cancel();
  }

  return (
    <div>
      <div className="page-head">
        <p className="overline">Dataset</p>
        <h1>Regions</h1>
        <p className="page-head__lead">
          {regions.length} of {MAX_REGIONS} regions.
        </p>
      </div>

      <form className="jss-card log-form admin-form" onSubmit={handleSubmit}>
        <h2 className="jss-card__title">{editingId ? "Edit region" : "Add a region"}</h2>
        <div className="form-row">
          <label className="form-field">
            <span>Name</span>
            <input name="name" className="jss-input" value={form.name} onChange={handleChange} />
          </label>
          <label className="form-field">
            <span>Continent</span>
            <input name="continent" className="jss-input" value={form.continent} onChange={handleChange} />
          </label>
          <label className="form-field">
            <span>Climate</span>
            <select name="climate" className="jss-input" value={form.climate} onChange={handleChange}>
              {CLIMATES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="form-field">
            <span>Terrain</span>
            <input name="terrain" className="jss-input" value={form.terrain} onChange={handleChange} />
          </label>
        </div>
        <label className="form-field">
          <span>Description</span>
          <textarea name="description" rows="2" className="jss-input" value={form.description} onChange={handleChange} />
        </label>
        <div className="form-row">
          <label className="form-field">
            <span>Latitude</span>
            <input name="latitude" type="number" step="any" className="jss-input" value={form.latitude} onChange={handleChange} />
          </label>
          <label className="form-field">
            <span>Longitude</span>
            <input name="longitude" type="number" step="any" className="jss-input" value={form.longitude} onChange={handleChange} />
          </label>
          <label className="form-field">
            <span>Biomes (comma separated, max 5)</span>
            <input name="biomes" className="jss-input" value={form.biomes} onChange={handleChange} />
          </label>
        </div>
        <label className="form-field">
          <span>Image URL (optional)</span>
          <input name="image" className="jss-input" value={form.image} onChange={handleChange} />
        </label>

        {error && <p className="form-error">{error}</p>}

        <div className="form-actions">
          <button
            type="submit"
            className="jss-btn jss-btn--ember"
            disabled={!editingId && regions.length >= MAX_REGIONS}
          >
            {editingId ? "Save region" : "Add region"}
          </button>
          {editingId && (
            <button type="button" className="jss-btn" onClick={cancel}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="table-wrap section">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Continent</th>
              <th>Climate</th>
              <th>Terrain</th>
              <th>Biomes</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {regions.map((r) => (
              <tr key={r._id} className={r._id === editingId ? "is-editing" : undefined}>
                <td>{r.name}</td>
                <td>{r.continent}</td>
                <td>
                  <span className={`climate-badge climate-badge--${r.climate}`}>{r.climate}</span>
                </td>
                <td>{r.terrain}</td>
                <td>{r.biomes.length}</td>
                <td className="admin-table__actions">
                  <button type="button" className="filter-chip" onClick={() => startEdit(r)}>
                    Edit
                  </button>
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

export default AdminRegions;
