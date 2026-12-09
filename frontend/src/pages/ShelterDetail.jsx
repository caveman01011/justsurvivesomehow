import { Link } from "react-router";
import shelters from "../data/shelters.json";

// Words shown for the shelter types.
const TYPE_LABELS = {
  temporary: "Temporary",
  semi_permanent: "Semi-permanent",
  permanent: "Permanent",
};

function ShelterDetail() {
  // ---------------------------------------------------------------
  // LOGIC SPOT 1, find the shelter (added in the walkthrough)
  //   - const { id } = useParams()
  //   - shelter = shelters.find(...) with that id
  //   - if no shelter: return a "Shelter not found" message
  // TEMP line so the page renders until then:
  const shelter = shelters[0];
  // ---------------------------------------------------------------

  // ---------------------------------------------------------------
  // LOGIC SPOT 2, material names (added in the walkthrough)
  //   - each item in shelter.materials has a resource id like "mat_wood";
  //     look it up in resources.json with find() to get its name and image
  // TEMP line: shows the raw ids for now
  const materials = shelter.materials.map((m) => ({
    _id: m.resource,
    name: m.resource,
    image: null,
    quantity: m.quantity,
  }));
  // ---------------------------------------------------------------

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
