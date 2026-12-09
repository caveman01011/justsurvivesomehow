import { Link, useParams } from "react-router";
import SafetyBadge from "../components/SafetyBadge.jsx";
import Loader from "../components/Loader.jsx";
import { useFetch } from "../hooks/useFetch.js";

// Words shown for the coded values.
const TYPE_LABELS = { plant: "Plant", animal: "Animal", material: "Material" };
const GROUP_LABELS = { dangerous: "Dangerous", huntable: "Huntable", livestock: "Livestock" };
const METHOD_LABELS = { hunt: "Hunt", fish: "Fish", trap: "Trap" };

function ResourceDetail() {
  // The id comes from the URL: /resources/:id
  const { id } = useParams();
  // The API answers 404 for a suggestion that is not approved yet, unless
  // we are an admin or its author (apiFetch sends our token).
  const { data: resource, loading, error } = useFetch(`/resources/${id}`);

  if (loading || !resource) {
    return (
      <article className="detail">
        <Link to="/regions" className="back-link">
          All regions
        </Link>
        {loading ? <Loader /> : <p className="empty-state">{error === "Not found." ? "Resource not found." : error}</p>}
      </article>
    );
  }

  // GET /api/resources/:id populates the regions: they are full objects.
  const foundIn = resource.regions;

  return (
    <article className="detail">
      <Link to={foundIn[0] ? `/regions/${foundIn[0]._id}` : "/regions"} className="back-link">
        Back to the guide
      </Link>

      <header className={`detail-head detail-head--${resource.safety}`}>
        <div className="item-slot item-slot--lg">
          {resource.image ? (
            <img src={resource.image} alt="" />
          ) : (
            <span className="item-slot__letter">{resource.name[0]}</span>
          )}
        </div>
        <div className="detail-head__text">
          <p className="overline">{TYPE_LABELS[resource.type]}</p>
          <h1 className="detail-head__title">{resource.name}</h1>
          <div className="tag-row">
            {resource.type !== "material" && <SafetyBadge safety={resource.safety} />}
            {resource.animalGroup && (
              <span className={`group-tag group-tag--${resource.animalGroup}`}>
                {GROUP_LABELS[resource.animalGroup]}
              </span>
            )}
            {resource.foodCategory && <span className="jss-tag">{resource.foodCategory}</span>}
            {resource.method && <span className="jss-tag">{METHOD_LABELS[resource.method]}</span>}
            {resource.growable && <span className="jss-tag">Can be grown</span>}
            {resource.raisable && <span className="jss-tag">Can be raised</span>}
          </div>
        </div>
      </header>

      {resource.safety === "toxic" && (
        <div className="jss-alert jss-alert--danger" role="alert">
          <div>
            <div className="jss-alert__title">Do not eat</div>
            <div className="jss-alert__body">
              This is toxic. Learn to recognise it so you can avoid it.
            </div>
          </div>
        </div>
      )}

      <div className="detail-grid">
        <section className="jss-card">
          <h2 className="jss-card__title">How to recognise it</h2>
          <p>{resource.description}</p>
        </section>

        {resource.usage && (
          <section className="jss-card">
            <h2 className="jss-card__title">
              {resource.type === "material" ? "How to use it" : "How to prepare it"}
            </h2>
            <p>{resource.usage}</p>
          </section>
        )}
      </div>

      <section className="section">
        <h2 className="overline">Found in</h2>
        <ul className="tag-row">
          {foundIn.map((region) => (
            <li key={region._id}>
              <Link to={`/regions/${region._id}`} className="jss-tag jss-tag--link">
                {region.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <aside className="jss-alert jss-alert--note disclaimer">
        <div className="jss-alert__body">
          Study project, not survival advice. Never eat a plant or animal you
          can't identify for sure.
        </div>
      </aside>
    </article>
  );
}

export default ResourceDetail;
