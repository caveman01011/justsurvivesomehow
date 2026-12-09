import { useMemo } from "react";
import { useSelector } from "react-redux";
import { useAuth } from "../../hooks/useAuth.js";
import { selectEntries } from "../../store/journalSlice.js";
import { db } from "../../data/db.js";
import StatCard from "../../components/StatCard.jsx";

// Admin dashboard. The numbers are computed with reduce on the mock data,
// the same figures GET /api/stats returns in phase 11.
function AdminHome() {
  const { user, users } = useAuth();
  const logs = useSelector(selectEntries);
  const { regions, resources, shelters } = db;

  const stats = useMemo(() => {
    const approved = resources.filter((r) => r.status === "approved");

    // { plant: 25, animal: 53, material: 5 }
    const perType = approved.reduce((acc, r) => {
      acc[r.type] = (acc[r.type] || 0) + 1;
      return acc;
    }, {});

    // { reg_north_africa: 1, ... }
    const usersPerRegion = users.reduce((acc, u) => {
      acc[u.region] = (acc[u.region] || 0) + 1;
      return acc;
    }, {});

    // Shelter journal entries counted by shelter id, most built first.
    const built = logs
      .filter((l) => l.type === "shelter" && l.shelter)
      .reduce((acc, l) => {
        acc[l.shelter] = (acc[l.shelter] || 0) + 1;
        return acc;
      }, {});
    const mostBuilt = Object.entries(built)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, count]) => ({ shelter: shelters.find((s) => s._id === id), count }));

    return {
      approved: approved.length,
      pending: resources.filter((r) => r.status === "pending").length,
      perType,
      usersPerRegion,
      mostBuilt,
    };
  }, [users, logs, resources, shelters]);

  return (
    <div>
      <div className="page-head">
        <p className="overline">Admin dashboard</p>
        <h1>Hello, {user.name}</h1>
      </div>

      <div className="stat-grid">
        <StatCard label="Users" value={users.length} to="/admin/users" />
        <StatCard label="Regions" value={regions.length} to="/admin/regions" />
        <StatCard label="Resources" value={stats.approved} to="/admin/resources" />
        <StatCard label="Shelters" value={shelters.length} to="/admin/shelters" />
        <StatCard label="Journal entries" value={logs.length} />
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
            {regions.map((r) => (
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
