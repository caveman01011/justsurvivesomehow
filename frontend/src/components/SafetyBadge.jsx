// Turns a resource's safety value into a coloured label.
// The colour is never the only signal: the label always says it in words.
const SAFETY_LABELS = {
  edible: "Edible",
  needs_preparation: "Prepare first",
  toxic: "Toxic",
  unknown: "Unknown",
};

function SafetyBadge({ safety = "unknown" }) {
  return (
    <span className={`safety-badge safety-badge--${safety}`}>
      {SAFETY_LABELS[safety]}
    </span>
  );
}

export default SafetyBadge;
