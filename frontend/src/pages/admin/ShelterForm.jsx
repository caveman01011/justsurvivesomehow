import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { apiFetch } from "../../api.js";
import { useFetch } from "../../hooks/useFetch.js";
import Loader from "../../components/Loader.jsx";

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
// This part loads the data; ShelterFields below starts its form state
// from it, so it only renders once everything has arrived.
function ShelterForm() {
  const { id } = useParams();
  const { data: existing, loading, error } = useFetch(id ? `/shelters/${id}` : null);
  const { data: regions } = useFetch("/regions");
  const { data: materialsList } = useFetch("/resources?type=material");

  if ((id && !existing) || !regions || !materialsList) {
    return (
      <div>
        <Link to="/admin/shelters" className="back-link">
          Shelters
        </Link>
        {loading || !regions || !materialsList ? (
          <Loader />
        ) : (
          <p className="empty-state">{error === "Not found." ? "Shelter not found." : error}</p>
        )}
      </div>
    );
  }
  return (
    <ShelterFields
      key={id || "new"}
      existing={id ? existing : null}
      regions={regions}
      materialsList={materialsList}
    />
  );
}

// GET /api/shelters/:id populates materials and regions: the form keeps ids.
function toForm(shelter) {
  return {
    ...EMPTY,
    ...shelter,
    materials: shelter.materials
      .filter((m) => m.resource)
      .map((m) => ({ resource: m.resource._id, quantity: m.quantity })),
    regions: shelter.regions.map((r) => r._id),
    image: shelter.image || "",
  };
}

function ShelterFields({ existing, regions, materialsList }) {
  const navigate = useNavigate();

  const [form, setForm] = useState(() => (existing ? toForm(existing) : EMPTY));
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  // useRef: put the cursor in the first step when the form opens.
  const firstStepRef = useRef(null);
  useEffect(() => {
    firstStepRef.current?.focus();
  }, []);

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

  async function handleSubmit(event) {
    event.preventDefault();
    const materials = form.materials
      .filter((m) => m.resource)
      .map((m) => ({ resource: m.resource, quantity: m.quantity.trim() }));
    const steps = form.steps.map((s) => s.trim()).filter(Boolean);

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

    // PUT to edit, POST to create (the server refuses a 6th shelter).
    setSending(true);
    try {
      if (existing) {
        await apiFetch(`/shelters/${existing._id}`, { method: "PUT", body: values });
      } else {
        await apiFetch("/shelters", { method: "POST", body: values });
      }
      navigate("/admin/shelters");
    } catch (err) {
      setError(err.message);
      setSending(false);
    }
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
        {regions.map((r) => (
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
        <button type="submit" className="jss-btn jss-btn--ember" disabled={sending}>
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
