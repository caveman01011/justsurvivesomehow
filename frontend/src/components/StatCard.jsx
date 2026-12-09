import { Link } from "react-router";

// One number on the admin dashboard. "to" is optional: with it, the
// whole card links to the page that manages that number.
function StatCard({ label, value, to, alert = false }) {
  const body = (
    <>
      <span className="stat-card__value">{value}</span>
      <span className="stat-card__label">{label}</span>
    </>
  );
  const className = alert ? "stat-card stat-card--alert" : "stat-card";

  return to ? (
    <Link to={to} className={className}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}

export default StatCard;
