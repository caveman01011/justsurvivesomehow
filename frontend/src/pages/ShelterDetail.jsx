import { Link, useParams } from "react-router";
import resources from "../data/resources.json";
import shelters from "../data/shelters.json";

// Words shown for the shelter types.
const TYPE_LABELS = {
  temporary: "Temporary",
  semi_permanent: "Semi-permanent",
  permanent: "Permanent",
};

function ShelterDetail() {
  // The id comes from the URL: /shelters/:id
  const { id } = useParams();
  const shelter = shelters.find((s) => s._id === id);

  if (!shelter) {
    return (
      <article className="detail">
        <Link to="/regions" className="back-link">
          All regions
        </Link>
        <p className="empty-state">Shelter not found.</p>
      </article>
    );
  }

  // Each material holds a resource id: look it up to get its name and icon.
  const materials = shelter.materials.map((m) => {
    const res = resources.find((r) => r._id === m.resource);
    return {
      _id: m.resource,
      name: res ? res.name : m.resource,
      image: res ? res.image : null,
      quantity: m.quantity,
    };
  });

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

      {/* Phase 6: this button saves a journal entry for logged-in survivors. */}
      <button type="button" className="jss-btn jss-btn--ember jss-btn--lg">
        I built this
      </button>
    </article>
  );
}

export default ShelterDetail;
