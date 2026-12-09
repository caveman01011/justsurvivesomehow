import { useMemo } from "react";
import { Link } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../../hooks/useAuth.js";
import { markReminderDone, selectJournal } from "../../store/journalSlice.js";
import { isDue, isOverdue } from "../../utils/reminders.js";
import regions from "../../data/regions.json";

// Survivor dashboard preview. Phase 6 turns it into UserLayout with the
// journal, growth timeline, reminders and profile pages.
function UserHome() {
  const { user } = useAuth();
  const region = regions.find((r) => r._id === user.region);

  // Read the store (useSelector) and send actions to it (useDispatch).
  const journal = useSelector(selectJournal);
  const dispatch = useDispatch();

  // Only this user's entries; recomputed only when the journal or user changes.
  const mine = useMemo(() => journal.filter((l) => l.user === user._id), [journal, user._id]);

  const count = (type) => mine.filter((l) => l.type === type).length;
  const due = mine
    .filter((l) => isDue(l))
    .sort((a, b) => a.remindAt.localeCompare(b.remindAt));

  return (
    <div>
      <header className="page-head">
        <p className="overline">Survivor dashboard</p>
        <h1>Welcome, {user.name}</h1>
        {region && (
          <p className="page-head__lead">
            Your region: <Link to={`/regions/${region._id}`}>{region.name}</Link>
          </p>
        )}
      </header>

      <div className="stat-row">
        <div className="stat jss-card">
          <span className="stat__value">{count("shelter")}</span>
          Shelters
        </div>
        <div className="stat jss-card">
          <span className="stat__value">{count("crop")}</span>
          Crops
        </div>
        <div className="stat jss-card">
          <span className="stat__value">{count("livestock")}</span>
          Livestock
        </div>
        <div className="stat jss-card">
          <span className="stat__value">{due.length}</span>
          Reminders due
        </div>
      </div>

      <section className="section">
        <h2 className="section__title">Reminders this week</h2>
        {due.length === 0 && <p className="empty-state">Nothing due. Rest while you can.</p>}
        <ul className="reminder-list">
          {due.map((log) => (
            <li
              key={log._id}
              className={`reminder jss-card ${isOverdue(log) ? "reminder--overdue" : ""}`}
            >
              <span>
                <strong>{log.title}</strong>
                <br />
                {isOverdue(log) ? "Overdue since " : "Due "}
                {log.remindAt}
              </span>
              <button
                type="button"
                className="jss-btn"
                onClick={() => dispatch(markReminderDone(log._id))}
              >
                Done
              </button>
            </li>
          ))}
        </ul>
      </section>

      <p className="hand-note">The full journal and growth tracking arrive in phase 6.</p>
    </div>
  );
}

export default UserHome;
