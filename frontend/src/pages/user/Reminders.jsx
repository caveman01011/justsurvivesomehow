import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { useJournal } from "../../hooks/useJournal.js";
import { update } from "../../store/journalSlice.js";
import LogRow from "../../components/LogRow.jsx";

// Today as "YYYY-MM-DD", to compare with remindAt.
function today() {
  return new Date().toISOString().slice(0, 10);
}

function Reminders() {
  const entries = useJournal();
  const dispatch = useDispatch();

  // Open reminders, soonest first, split into overdue and upcoming.
  const open = entries
    .filter((e) => e.remindAt && !e.reminderDone)
    .sort((a, b) => a.remindAt.localeCompare(b.remindAt));
  const overdue = open.filter((e) => e.remindAt < today());
  const upcoming = open.filter((e) => e.remindAt >= today());

  const markDone = useCallback(
    (id) => dispatch(update({ _id: id, changes: { reminderDone: true } })),
    [dispatch]
  );

  return (
    <div>
      <div className="page-head">
        <p className="overline">Survivor journal</p>
        <h1>Reminders</h1>
      </div>

      <section>
        <h2 className="section__title">Overdue</h2>
        {overdue.length === 0 ? (
          <p className="empty-state">Nothing overdue.</p>
        ) : (
          <ul className="log-list">
            {overdue.map((e) => (
              <LogRow key={e._id} entry={e} onReminderDone={markDone} />
            ))}
          </ul>
        )}
      </section>

      <section className="section">
        <h2 className="section__title">Upcoming</h2>
        {upcoming.length === 0 ? (
          <p className="empty-state">No reminder planned.</p>
        ) : (
          <ul className="log-list">
            {upcoming.map((e) => (
              <LogRow key={e._id} entry={e} onReminderDone={markDone} />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default Reminders;
