import { Link } from "react-router";

// Words shown for the shelter types.
const TYPE_LABELS = {
  temporary: "Temporary",
  semi_permanent: "Semi-permanent",
  permanent: "Permanent",
};

function ShelterCard({ shelter }) {
  return (
    <Link to={`/shelters/${shelter._id}`} className="shelter-card">
      <div className="shelter-card__top">
        <h3 className="shelter-card__name">{shelter.name}</h3>
        <span className={`difficulty difficulty--${shelter.difficulty}`}>
          {shelter.difficulty}
        </span>
      </div>
      <p className="shelter-card__text">{shelter.description}</p>
      <dl className="facts">
        <div>
          <dt>Type</dt>
          <dd>{TYPE_LABELS[shelter.type]}</dd>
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
    </Link>
  );
}

export default ShelterCard;
