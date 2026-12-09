import { useAuth } from "../../hooks/useAuth.js";
import { useFetch } from "../../hooks/useFetch.js";
import StatCard from "../../components/StatCard.jsx";
import Loader from "../../components/Loader.jsx";

// Admin dashboard. GET /api/stats counts everything on the server
// (with reduce); the regions are only needed for their names.
function AdminHome() {
  const { user } = useAuth();
  const { data: stats, loading, error } = useFetch("/stats");
  const { data: regions } = useFetch("/regions");

  if (loading || !stats) {
    return <Loader error={error} />;
  }

  return (
    <div>
      <div className="page-head">
        <p className="overline">Admin dashboard</p>
        <h1>Hello, {user.name}</h1>
      </div>

      <div className="stat-grid">
        <StatCard label="Users" value={stats.counts.users} to="/admin/users" />
        <StatCard label="Regions" value={stats.counts.regions} to="/admin/regions" />
        <StatCard label="Resources" value={stats.approved} to="/admin/resources" />
        <StatCard label="Shelters" value={stats.counts.shelters} to="/admin/shelters" />
        <StatCard label="Journal entries" value={stats.counts.logs} />
        <StatCard
          label="Suggestions to review"
          value={stats.pending}
          to="/admin/suggestions"
          alert={stats.pending > 0}
        />
      </div>

      <div className="dashboard__grid section">
        <section className="jss-card">
          <h2 className="jss-card__title">Resources by type</h2>
          <ul className="count-list">
            <li>
              <span>Plants</span>
              <strong>{stats.perType.plant || 0}</strong>
            </li>
            <li>
              <span>Animals</span>
              <strong>{stats.perType.animal || 0}</strong>
            </li>
            <li>
              <span>Materials</span>
              <strong>{stats.perType.material || 0}</strong>
            </li>
          </ul>
        </section>

        <section className="jss-card">
          <h2 className="jss-card__title">Users per region</h2>
          <ul className="count-list">
            {(regions || []).map((r) => (
              <li key={r._id}>
                <span>{r.name}</span>
                <strong>{stats.usersPerRegion[r._id] || 0}</strong>
              </li>
            ))}
          </ul>
        </section>

        <section className="jss-card">
          <h2 className="jss-card__title">Most-built shelters</h2>
          {stats.mostBuilt.length === 0 ? (
            <p className="hand-note">No shelter built yet.</p>
          ) : (
            <ol className="count-list">
              {stats.mostBuilt.map(({ shelter, count }, index) => (
                <li key={shelter ? shelter._id : index}>
                  <span>{shelter ? shelter.name : "Deleted shelter"}</span>
                  <strong>{count}</strong>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}

export default AdminHome;
