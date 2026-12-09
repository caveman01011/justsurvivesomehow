import { useMemo } from "react";
import { Link } from "react-router";
import { useAuth } from "../../hooks/useAuth.js";
import { useJournal, useMarkReminderDone } from "../../hooks/useJournal.js";
import { isReminderDue, STAGES, STAGE_LABELS } from "../../store/journalSlice.js";
import RegionCard from "../../components/RegionCard.jsx";
import LogRow from "../../components/LogRow.jsx";
import { useFetch } from "../../hooks/useFetch.js";

// Survivor dashboard: my region, what I built, my crops and livestock
// by stage, and the reminders due this week. The journal comes from Redux.
function UserHome() {
  const { user } = useAuth();
  const { data: region, loading: regionLoading } = useFetch(
    user.region ? `/regions/${user.region}` : null
  );
  const entries = useJournal();

  // Count my entries by type in one pass with reduce (chapter 2).
  const counts = useMemo(
    () =>
      entries.reduce(
        (acc, e) => {
          acc[e.type] += 1;
          return acc;
        },
        { shelter: 0, crop: 0, livestock: 0, hunt_fish: 0, note: 0 }
      ),
    [entries]
  );

  // Crops and livestock grouped by stage: { start: 0, growth: 2, ... }
  const byStage = useMemo(() => {
    const groups = Object.fromEntries(STAGES.map((s) => [s, 0]));
    entries
      .filter((e) => e.type === "crop" || e.type === "livestock")
      .forEach((e) => {
        groups[e.stage] += 1;
      });
    return groups;
  }, [entries]);

  const due = entries.filter(isReminderDue);

  // The same function is passed to every LogRow.
  const markDone = useMarkReminderDone();

  return (
    <div className="dashboard">
      <div className="page-head">
        <p className="overline">Survivor dashboard</p>
        <h1>Welcome, {user.name}</h1>
      </div>

      <div className="dashboard__grid">
        <section>
          <h2 className="overline">Your region</h2>
          {regionLoading ? null : region ? (
            <RegionCard region={region} />
          ) : (
            <p className="empty-state">
              No region yet. <Link to="/dashboard/profile">Pick one</Link>
            </p>
          )}
        </section>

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
              <dt>Hunts and catches</dt>
              <dd>{counts.hunt_fish}</dd>
            </div>
          </dl>

          <h3 className="overline dashboard__sub">Crops and livestock by stage</h3>
          <ul className="stage-bars">
            {STAGES.map((stage) => (
              <li key={stage}>
                <span>{STAGE_LABELS[stage]}</span>
                <strong>{byStage[stage]}</strong>
              </li>
            ))}
          </ul>

          <Link to="/dashboard/journal/new" className="jss-btn jss-btn--ember">
            New entry
          </Link>
        </section>
      </div>

      <section className="section">
        <h2 className="section__title">Reminders due this week</h2>
        {due.length === 0 ? (
          <p className="empty-state">Nothing due. Rest while you can.</p>
        ) : (
          <ul className="log-list">
            {due.map((e) => (
              <LogRow key={e._id} entry={e} onReminderDone={markDone} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default UserHome;
