import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useDispatch } from "react-redux";
import { useAuth } from "../hooks/useAuth.js";
import { add } from "../store/journalSlice.js";
import { apiFetch } from "../api.js";
import { useFetch } from "../hooks/useFetch.js";
import Loader from "../components/Loader.jsx";

// Words shown for the shelter types.
const TYPE_LABELS = {
  temporary: "Temporary",
  semi_permanent: "Semi-permanent",
  permanent: "Permanent",
};

function ShelterDetail() {
  // The id comes from the URL: /shelters/:id. The API fills in each
  // material's resource and the regions (populate).
  const { id } = useParams();
  const { data: shelter, loading, error } = useFetch(`/shelters/${id}`);
  const { user } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState(null);

  if (loading || !shelter) {
    return (
      <article className="detail">
        <Link to="/regions" className="back-link">
          All regions
        </Link>
        {loading ? <Loader /> : <p className="empty-state">{error === "Not found." ? "Shelter not found." : error}</p>}
      </article>
    );
  }

  // A material whose resource was deleted comes back as null: skip it.
  const materials = shelter.materials
    .filter((m) => m.resource)
    .map((m) => ({
      _id: m.resource._id,
      name: m.resource.name,
      image: m.resource.image,
      quantity: m.quantity,
    }));

  // POST /api/logs, then put the saved entry in the Redux journal.
  // The server takes the user and region from the token.
  async function handleBuilt() {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      const entry = await apiFetch("/logs", {
        method: "POST",
        body: {
          type: "shelter",
          shelter: shelter._id,
          title: `Built a ${shelter.name.toLowerCase()}`,
          stage: "done",
        },
      });
      dispatch(add(entry));
      setSaved(true);
      setSaveError(null);
    } catch (err) {
      setSaveError(err.message);
    }
  }

  return (
    <article className="detail">
      <Link to="/regions" className="back-link">
        All regions
      </Link>

      <header className="shelter-head jss-frame">
        <div className="jss-frame__inner">
          <p className="overline">{TYPE_LABELS[shelter.type]} shelter</p>
          <h1 className="detail-head__title">{shelter.name}</h1>
          <p className="shelter-head__text">{shelter.description}</p>
          <dl className="facts facts--lg">
            <div>
              <dt>Difficulty</dt>
              <dd>
                <span className={`difficulty difficulty--${shelter.difficulty}`}>
                  {shelter.difficulty}
                </span>
              </dd>
            </div>
            <div>
              <dt>Build time</dt>
              <dd>{shelter.buildHours} h</dd>
            </div>
            <div>
              <dt>Sleeps</dt>
              <dd>{shelter.capacity}</dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="detail-grid detail-grid--shelter">
        <section className="jss-card">
          <h2 className="jss-card__title">Materials</h2>
          <ul className="material-list">
            {materials.map((m) => (
              <li key={m._id}>
                <div className="item-slot item-slot--sm">
                  {m.image ? (
                    <img src={m.image} alt="" />
                  ) : (
                    <span className="item-slot__letter">{m.name[0]}</span>
                  )}
                </div>
                <div>
                  <Link to={`/resources/${m._id}`} className="material-list__name">
                    {m.name}
                  </Link>
                  <span className="material-list__qty">{m.quantity}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="jss-card">
          <h2 className="jss-card__title">How to build it</h2>
          <ol className="build-steps">
            {shelter.steps.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
        </section>
      </div>

      {/* Saves a journal entry; visitors are sent to the login page. */}
      {saveError && <p className="form-error">{saveError}</p>}
      {saved ? (
        <p className="hand-note">
          Added to your journal. <Link to="/dashboard">See your dashboard</Link>
        </p>
      ) : (
        <button type="button" className="jss-btn jss-btn--ember jss-btn--lg" onClick={handleBuilt}>
          I built this
        </button>
      )}
    </article>
  );
}

export default ShelterDetail;
