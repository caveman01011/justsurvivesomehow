import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { db, save, newId } from "../../data/db.js";

const FOOD_CATEGORIES = {
  plant: ["fruit", "root", "leaf", "seed", "mushroom"],
  animal: ["game", "fish", "bird", "reptile", "insect"],
};

const EMPTY = {
  name: "",
  type: "plant",
  regions: [],
  description: "",
  safety: "unknown",
  method: "",
  usage: "",
  growable: false,
  raisable: false,
  image: "",
  foodCategory: "",
  animalGroup: "",
};

// One form for create (/admin/resources/new) and edit (/admin/resources/:id/edit).
function ResourceForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const existing = id ? db.resources.find((r) => r._id === id) : null;

  const [form, setForm] = useState(() =>
    existing
      ? {
          ...EMPTY,
          ...existing,
          method: existing.method || "",
          image: existing.image || "",
          foodCategory: existing.foodCategory || "",
          animalGroup: existing.animalGroup || "",
        }
      : EMPTY
  );
  const [error, setError] = useState(null);

  if (id && !existing) {
    return (
      <div>
        <Link to="/admin/resources" className="back-link">
          Resources
        </Link>
        <p className="empty-state">Resource not found.</p>
      </div>
    );
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    if (name === "type") {
      // Fields of the old type no longer apply.
      setForm({ ...form, type: value, foodCategory: "", animalGroup: "", method: "", growable: false, raisable: false });
    } else {
      setForm({ ...form, [name]: type === "checkbox" ? checked : value });
    }
  }

  // Region checkboxes: add or remove the id from the array.
  function toggleRegion(regionId) {
    const regions = form.regions.includes(regionId)
      ? form.regions.filter((r) => r !== regionId)
      : [...form.regions, regionId];
    setForm({ ...form, regions });
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!form.name.trim()) {
      setError("The name is required.");
      return;
    }
    if (form.regions.length === 0) {
      setError("Pick at least one region.");
      return;
    }

    const isAnimal = form.type === "animal";
    const values = {
      name: form.name.trim(),
      type: form.type,
      regions: form.regions,
      description: form.description.trim(),
      safety: form.safety,
      method: isAnimal ? form.method || null : null,
      usage: form.usage.trim(),
      growable: form.type === "plant" && form.growable,
      raisable: isAnimal && form.animalGroup === "livestock" && form.raisable,
      image: form.image.trim() || null,
      foodCategory: form.type === "material" ? null : form.foodCategory || null,
      animalGroup: isAnimal ? form.animalGroup || null : null,
    };

    const next = existing
      ? db.resources.map((r) => (r._id === existing._id ? { ...r, ...values } : r))
      : [
          ...db.resources,
          // Created by the admin: published at once.
          { _id: newId("res"), ...values, status: "approved", submittedBy: null, createdAt: new Date().toISOString() },
        ];
    save("resources", next);
    navigate("/admin/resources");
  }

  return (
    <form className="jss-card log-form admin-form" onSubmit={handleSubmit}>
      <Link to="/admin/resources" className="back-link">
        Resources
      </Link>
      <h1 className="jss-card__title">{existing ? `Edit ${existing.name}` : "New resource"}</h1>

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
        {form.type !== "material" && (
          <label className="form-field">
            <span>Safety</span>
            <select name="safety" className="jss-input" value={form.safety} onChange={handleChange}>
              <option value="edible">Edible</option>
              <option value="needs_preparation">Prepare first</option>
              <option value="toxic">Toxic</option>
              <option value="unknown">Unknown</option>
            </select>
          </label>
        )}
      </div>

      <fieldset className="form-field checkbox-group">
        <legend>Regions</legend>
        {db.regions.map((r) => (
          <label key={r._id} className="form-check">
            <input type="checkbox" checked={form.regions.includes(r._id)} onChange={() => toggleRegion(r._id)} />
            {r.name}
          </label>
        ))}
      </fieldset>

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
            <>
              <label className="form-field">
                <span>Group</span>
                <select name="animalGroup" className="jss-input" value={form.animalGroup} onChange={handleChange}>
                  <option value="">Choose</option>
                  <option value="dangerous">Dangerous</option>
                  <option value="huntable">Huntable</option>
                  <option value="livestock">Livestock</option>
                </select>
              </label>
              <label className="form-field">
                <span>Method</span>
                <select name="method" className="jss-input" value={form.method} onChange={handleChange}>
                  <option value="">None</option>
                  <option value="hunt">Hunt</option>
                  <option value="fish">Fish</option>
                  <option value="trap">Trap</option>
                </select>
              </label>
            </>
          )}
        </div>
      )}

      {form.type === "plant" && (
        <label className="form-check">
          <input name="growable" type="checkbox" checked={form.growable} onChange={handleChange} />
          Can be grown as a crop
        </label>
      )}
      {form.type === "animal" && form.animalGroup === "livestock" && (
        <label className="form-check">
          <input name="raisable" type="checkbox" checked={form.raisable} onChange={handleChange} />
          Can be raised as livestock
        </label>
      )}

      <label className="form-field">
        <span>How to recognise it</span>
        <textarea name="description" rows="3" className="jss-input" value={form.description} onChange={handleChange} />
      </label>
      <label className="form-field">
        <span>{form.type === "material" ? "How to use it" : "How to cook or use it"}</span>
        <textarea name="usage" rows="3" className="jss-input" value={form.usage} onChange={handleChange} />
      </label>
      <label className="form-field">
        <span>Image URL (optional)</span>
        <input name="image" className="jss-input" value={form.image} onChange={handleChange} />
      </label>

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="submit" className="jss-btn jss-btn--ember">
          {existing ? "Save changes" : "Create resource"}
        </button>
        <Link to="/admin/resources" className="jss-btn">
          Cancel
        </Link>
      </div>
    </form>
  );
}

export default ResourceForm;
