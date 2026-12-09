import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { apiFetch } from "../../api.js";
import { useFetch } from "../../hooks/useFetch.js";
import Loader from "../../components/Loader.jsx";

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
// This part loads the data; ResourceFields below starts its form state
// from it, so it only renders once everything has arrived.
function ResourceForm() {
  const { id } = useParams();
  const { data: existing, loading, error } = useFetch(id ? `/resources/${id}` : null);
  const { data: regions } = useFetch("/regions");

  if ((id && !existing) || !regions) {
    return (
      <div>
        <Link to="/admin/resources" className="back-link">
          Resources
        </Link>
        {loading || !regions ? <Loader /> : <p className="empty-state">{error === "Not found." ? "Resource not found." : error}</p>}
      </div>
    );
  }
  return <ResourceFields key={id || "new"} existing={id ? existing : null} regions={regions} />;
}

function ResourceFields({ existing, regions }) {
  const navigate = useNavigate();

  const [form, setForm] = useState(() =>
    existing
      ? {
          ...EMPTY,
          ...existing,
          // GET /api/resources/:id populates the regions: keep their ids.
          regions: existing.regions.map((r) => r._id),
          method: existing.method || "",
          image: existing.image || "",
          foodCategory: existing.foodCategory || "",
          animalGroup: existing.animalGroup || "",
        }
      : EMPTY
  );
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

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

  async function handleSubmit(event) {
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

    // PUT to edit, POST to create (the server publishes an admin's resource at once).
    setSending(true);
    try {
      if (existing) {
        await apiFetch(`/resources/${existing._id}`, { method: "PUT", body: values });
      } else {
        await apiFetch("/resources", { method: "POST", body: values });
      }
      navigate("/admin/resources");
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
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
        {regions.map((r) => (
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
        <button type="submit" className="jss-btn jss-btn--ember" disabled={sending}>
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
