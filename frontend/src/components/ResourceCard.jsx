import { Link } from "react-router";
import SafetyBadge from "./SafetyBadge.jsx";

// Words shown for the animal groups.
const GROUP_LABELS = {
  dangerous: "Dangerous",
  huntable: "Huntable",
  livestock: "Livestock",
};

function ResourceCard({ resource }) {
  return (
    <Link
      to={`/resources/${resource._id}`}
      className={`resource-card resource-card--${resource.safety}`}
    >
      <div className="item-slot">
        {resource.image ? (
          <img src={resource.image} alt="" />
        ) : (
          <span className="item-slot__letter">{resource.name[0]}</span>
        )}
      </div>

      <div className="resource-card__body">
        <h3 className="resource-card__name">{resource.name}</h3>
        <div className="tag-row">
          {resource.type !== "material" && <SafetyBadge safety={resource.safety} />}
          {resource.animalGroup && (
            <span className={`group-tag group-tag--${resource.animalGroup}`}>
              {GROUP_LABELS[resource.animalGroup]}
            </span>
          )}
          {resource.foodCategory && <span className="jss-tag">{resource.foodCategory}</span>}
        </div>
      </div>
    </Link>
  );
}

export default ResourceCard;
