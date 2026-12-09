import { Link } from "react-router";
import resources from "../data/resources.json";
import SafetyBadge from "../components/SafetyBadge.jsx";

// Words shown for the coded values.
const TYPE_LABELS = { plant: "Plant", animal: "Animal", material: "Material" };
const GROUP_LABELS = { dangerous: "Dangerous", huntable: "Huntable", livestock: "Livestock" };
const METHOD_LABELS = { hunt: "Hunt", fish: "Fish", trap: "Trap" };

function ResourceDetail() {
  // ---------------------------------------------------------------
  // LOGIC SPOT 1, find the resource (added in the walkthrough)
  //   - const { id } = useParams()
  //   - resource = resources.find(...) with that id
  //   - if no resource: return a "Resource not found" message
  // TEMP line so the page renders until then:
  const resource = resources[1];
  // ---------------------------------------------------------------

  // ---------------------------------------------------------------
  // LOGIC SPOT 2, region names (added in the walkthrough)
  //   - resource.regions holds ids like "reg_north_africa";
  //     turn each into its region object with regions.find(...)
  // TEMP line: shows the raw ids for now
  const foundIn = resource.regions.map((id) => ({ _id: id, name: id }));
  // ---------------------------------------------------------------

  return (
    <article className="detail">
      <Link to={`/regions/${resource.regions[0]}`} className="back-link">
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
