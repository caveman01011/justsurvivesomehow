import { useMemo } from "react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import { useAuth } from "../../hooks/useAuth.js";
import { selectEntries, isReminderDue } from "../../store/journalSlice.js";
import regions from "../../data/regions.json";

// Survivor dashboard. Phase 5 reads the counts from the Redux journal;
// phase 6 adds UserLayout and the journal, reminders and profile pages.
function UserHome() {
  const { user } = useAuth();
  const region = regions.find((r) => r._id === user.region);
  const entries = useSelector(selectEntries);

  // Count my entries by type in one pass with reduce (chapter 2).
  // useMemo: recount only when the journal or the user changes.
  const counts = useMemo(
    () =>
      entries
        .filter((e) => e.user === user._id)
        .reduce(
          (acc, e) => {
            acc[e.type] = (acc[e.type] || 0) + 1;
            if (isReminderDue(e)) acc.due += 1;
            return acc;
          },
          { shelter: 0, crop: 0, livestock: 0, hunt_fish: 0, note: 0, due: 0 }
        ),
    [entries, user._id]
  );

  return (
    <div>
      <div className="page-head">
        <p className="overline">Survivor dashboard</p>
        <h1>Welcome, {user.name}</h1>
        {region && (
          <p className="page-head__lead">
            Your region: <Link to={`/regions/${region._id}`}>{region.name}</Link>
          </p>
        )}
      </div>

      <section className="jss-card">
        <h2 className="jss-card__title">Your journal</h2>
        <dl className="facts facts--lg">
          <div>
            <dt>Shelters built</dt>
            <dd>{counts.shelter}</dd>
          </div>
          <div>
            <dt>Crops</dt>
            <dd>{counts.crop}</dd>
          </div>
          <div>
            <dt>Livestock</dt>
            <dd>{counts.livestock}</dd>
          </div>
          <div>
            <dt>Reminders due</dt>
            <dd>{counts.due}</dd>
          </div>
        </dl>
      </section>

      <p className="hand-note">Journal list, growth tracking and reminders arrive in phase 6.</p>
    </div>
  );
}

export default UserHome;
