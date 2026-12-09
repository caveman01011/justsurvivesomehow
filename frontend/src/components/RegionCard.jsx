import { Link } from "react-router";

function RegionCard({ region }) {
  return (
    <Link to={`/regions/${region._id}`} className="region-card">
      <div className="region-card__head jss-olive">
        <span className="region-card__continent">{region.continent}</span>
        <h3 className="region-card__name">{region.name}</h3>
      </div>
      <div className="region-card__body">
        <div className="tag-row">
          <span className={`climate-badge climate-badge--${region.climate}`}>
            {region.climate}
          </span>
          <span className="jss-tag">{region.terrain}</span>
        </div>
        <p className="region-card__text">{region.description}</p>
        <span className="region-card__cta">Open the guide</span>
      </div>
    </Link>
  );
}

export default RegionCard;
