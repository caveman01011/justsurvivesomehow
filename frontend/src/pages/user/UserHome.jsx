import { Link } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";
import regions from "../../data/regions.json";

// Placeholder for the survivor dashboard. Phase 6 replaces it with
// UserLayout and the journal, reminders and profile pages.
function UserHome() {
  const { user } = useAuth();
  const region = regions.find((r) => r._id === user.region);

  return (
    <div className="page-head">
      <p className="overline">Survivor dashboard</p>
      <h1>Welcome, {user.name}</h1>
      {region && (
        <p className="page-head__lead">
          Your region: <Link to={`/regions/${region._id}`}>{region.name}</Link>
        </p>
      )}
      <p className="hand-note">Journal, growth tracking and reminders arrive in phase 6.</p>
    </div>
  );
}

export default UserHome;
