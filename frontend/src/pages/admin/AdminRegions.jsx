import { useState } from "react";
import { apiFetch } from "../../api.js";
import { useFetch } from "../../hooks/useFetch.js";
import Loader from "../../components/Loader.jsx";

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
  // setData shows each change at once, without loading the list again.
  const { data, loading, error: loadError, setData: setRegions } = useFetch("/regions");
  const regions = data || [];
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null); // null = adding
  const [error, setError] = useState(null);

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

  // The server checks the rest (unique name, 5 regions at most) and its
  // message is shown in the form.
  async function handleSubmit(event) {
    event.preventDefault();
    const name = form.name.trim();
    if (!name || !form.continent.trim()) {
      setError("Name and continent are required.");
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

    try {
      if (editingId) {
        const saved = await apiFetch(`/regions/${editingId}`, { method: "PUT", body: values });
        setRegions(regions.map((r) => (r._id === editingId ? saved : r)));
      } else {
        const created = await apiFetch("/regions", { method: "POST", body: values });
        setRegions([...regions, created]);
      }
      cancel();
    } catch (err) {
      setError(err.message);
    }
  }

  // DELETE /api/regions/:id: the server refuses (400) while a user,
  // resource or shelter still uses the region.
  async function handleDelete(region) {
    if (!window.confirm(`Delete the region "${region.name}"?`)) return;
    try {
      await apiFetch(`/regions/${region._id}`, { method: "DELETE" });
      setRegions(regions.filter((r) => r._id !== region._id));
      if (editingId === region._id) cancel();
    } catch (err) {
      setError(err.message);
    }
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

      {(loading || loadError) && <Loader error={loadError} />}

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
