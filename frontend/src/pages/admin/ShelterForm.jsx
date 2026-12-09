import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { db, save, newId } from "../../data/db.js";

const EMPTY = {
  name: "",
  type: "temporary",
  description: "",
  difficulty: "easy",
  buildHours: 1,
  capacity: 1,
  materials: [{ resource: "", quantity: "" }],
  regions: [],
  steps: [""],
  image: "",
};

// One form for create (/admin/shelters/new) and edit (/admin/shelters/:id/edit).
function ShelterForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const existing = id ? db.shelters.find((s) => s._id === id) : null;
  const materialsList = db.resources.filter((r) => r.type === "material");

  const [form, setForm] = useState(() =>
    existing ? { ...EMPTY, ...existing, image: existing.image || "" } : EMPTY
  );
  const [error, setError] = useState(null);

  // useRef: put the cursor in the first step when the form opens.
  const firstStepRef = useRef(null);
  useEffect(() => {
    firstStepRef.current?.focus();
  }, []);

  if (id && !existing) {
    return (
      <div>
        <Link to="/admin/shelters" className="back-link">
          Shelters
        </Link>
        <p className="empty-state">Shelter not found.</p>
      </div>
    );
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
  }

  function toggleRegion(regionId) {
    const regions = form.regions.includes(regionId)
      ? form.regions.filter((r) => r !== regionId)
      : [...form.regions, regionId];
    setForm({ ...form, regions });
  }

  // ----- Materials: a list of { resource, quantity } rows -----
  function changeMaterial(index, field, value) {
    const materials = form.materials.map((m, i) => (i === index ? { ...m, [field]: value } : m));
    setForm({ ...form, materials });
  }
  function addMaterial() {
    setForm({ ...form, materials: [...form.materials, { resource: "", quantity: "" }] });
  }
  function removeMaterial(index) {
    setForm({ ...form, materials: form.materials.filter((_, i) => i !== index) });
  }

  // ----- Steps: an ordered list of strings -----
  function changeStep(index, value) {
    setForm({ ...form, steps: form.steps.map((s, i) => (i === index ? value : s)) });
  }
  function addStep() {
    setForm({ ...form, steps: [...form.steps, ""] });
  }
  function removeStep(index) {
    setForm({ ...form, steps: form.steps.filter((_, i) => i !== index) });
  }

  function handleSubmit(event) {
    event.preventDefault();
    const materials = form.materials
      .filter((m) => m.resource)
      .map((m) => ({ resource: m.resource, quantity: m.quantity.trim() }));
    const steps = form.steps.map((s) => s.trim()).filter(Boolean);

    if (!existing && db.shelters.length >= 5) return setError("JSS keeps at most 5 shelters.");
    if (!form.name.trim()) return setError("The name is required.");
    if (form.regions.length === 0) return setError("Pick at least one region.");
    if (Number(form.buildHours) < 0) return setError("The build time can't be negative.");
    if (Number(form.capacity) < 1) return setError("A shelter holds at least 1 person.");
    if (steps.length === 0) return setError("Add at least one build step.");

    const values = {
      name: form.name.trim(),
      type: form.type,
      description: form.description.trim(),
      difficulty: form.difficulty,
      buildHours: Number(form.buildHours),
      capacity: Number(form.capacity),
      materials,
      regions: form.regions,
      steps,
      image: form.image.trim() || null,
    };

    const next = existing
      ? db.shelters.map((s) => (s._id === existing._id ? { ...s, ...values } : s))
      : [...db.shelters, { _id: newId("sh"), ...values, createdAt: new Date().toISOString() }];
    save("shelters", next);
    navigate("/admin/shelters");
  }

  return (
    <form className="jss-card log-form admin-form" onSubmit={handleSubmit}>
      <Link to="/admin/shelters" className="back-link">
        Shelters
      </Link>
      <h1 className="jss-card__title">{existing ? `Edit ${existing.name}` : "New shelter"}</h1>

      <div className="form-row">
        <label className="form-field">
          <span>Name</span>
          <input name="name" className="jss-input" value={form.name} onChange={handleChange} />
        </label>
        <label className="form-field">
          <span>Type</span>
          <select name="type" className="jss-input" value={form.type} onChange={handleChange}>
            <option value="temporary">Temporary</option>
            <option value="semi_permanent">Semi-permanent</option>
            <option value="permanent">Permanent</option>
          </select>
        </label>
        <label className="form-field">
          <span>Difficulty</span>
          <select name="difficulty" className="jss-input" value={form.difficulty} onChange={handleChange}>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </label>
      </div>

      <div className="form-row">
        <label className="form-field">
          <span>Build time (hours)</span>
          <input name="buildHours" type="number" min="0" className="jss-input" value={form.buildHours} onChange={handleChange} />
        </label>
        <label className="form-field">
          <span>Sleeps</span>
          <input name="capacity" type="number" min="1" className="jss-input" value={form.capacity} onChange={handleChange} />
        </label>
        <label className="form-field">
          <span>Image URL (optional)</span>
          <input name="image" className="jss-input" value={form.image} onChange={handleChange} />
        </label>
      </div>

      <label className="form-field">
        <span>What it protects from</span>
        <textarea name="description" rows="2" className="jss-input" value={form.description} onChange={handleChange} />
      </label>

      <fieldset className="form-field checkbox-group">
        <legend>Regions</legend>
        {db.regions.map((r) => (
          <label key={r._id} className="form-check">
            <input type="checkbox" checked={form.regions.includes(r._id)} onChange={() => toggleRegion(r._id)} />
            {r.name}
          </label>
        ))}
      </fieldset>

      <fieldset className="form-field list-editor">
        <legend>Materials</legend>
        {form.materials.map((m, index) => (
          <div key={index} className="list-editor__row">
            <select
              className="jss-input"
              aria-label={`Material ${index + 1}`}
              value={m.resource}
              onChange={(e) => changeMaterial(index, "resource", e.target.value)}
            >
              <option value="">Choose a material</option>
              {materialsList.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.name}
                </option>
              ))}
            </select>
            <input
              className="jss-input"
              aria-label={`Quantity ${index + 1}`}
              placeholder="e.g. 20 branches"
              value={m.quantity}
              onChange={(e) => changeMaterial(index, "quantity", e.target.value)}
            />
            <button type="button" className="filter-chip filter-chip--danger" onClick={() => removeMaterial(index)}>
              Remove
            </button>
          </div>
        ))}
        <button type="button" className="filter-chip" onClick={addMaterial}>
          + Add material
        </button>
      </fieldset>

      <fieldset className="form-field list-editor">
        <legend>Build steps, in order</legend>
        {form.steps.map((step, index) => (
          <div key={index} className="list-editor__row">
            <span className="list-editor__num">{index + 1}.</span>
            <input
              ref={index === 0 ? firstStepRef : undefined}
              className="jss-input"
              aria-label={`Step ${index + 1}`}
              value={step}
              onChange={(e) => changeStep(index, e.target.value)}
            />
            <button type="button" className="filter-chip filter-chip--danger" onClick={() => removeStep(index)}>
              Remove
            </button>
          </div>
        ))}
        <button type="button" className="filter-chip" onClick={addStep}>
          + Add step
        </button>
      </fieldset>

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="submit" className="jss-btn jss-btn--ember">
          {existing ? "Save changes" : "Create shelter"}
        </button>
        <Link to="/admin/shelters" className="jss-btn">
          Cancel
        </Link>
      </div>
    </form>
  );
}

export default ShelterForm;
