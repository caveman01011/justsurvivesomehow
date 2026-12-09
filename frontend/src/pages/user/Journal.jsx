import { useCallback, useState } from "react";
import { Link } from "react-router";
import { useDispatch } from "react-redux";
import { useJournal } from "../../hooks/useJournal.js";
import { update, TYPE_LABELS } from "../../store/journalSlice.js";
import LogRow from "../../components/LogRow.jsx";

// "all" plus every journal type, for the filter chips.
const FILTERS = ["all", ...Object.keys(TYPE_LABELS)];

function Journal() {
  const entries = useJournal();
  const dispatch = useDispatch();
  const [filter, setFilter] = useState("all");

  const shown = filter === "all" ? entries : entries.filter((e) => e.type === filter);

  const markDone = useCallback(
    (id) => dispatch(update({ _id: id, changes: { reminderDone: true } })),
    [dispatch]
  );

  return (
    <div>
      <div className="page-head page-head--row">
        <div>
          <p className="overline">Survivor journal</p>
          <h1>Journal</h1>
        </div>
        <Link to="/dashboard/journal/new" className="jss-btn jss-btn--ember">
          New entry
        </Link>
      </div>

      <div className="filter-bar" role="group" aria-label="Filter by type">
        <span className="filter-bar__label">Show</span>
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            className="filter-chip"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
          >
            {f === "all" ? "All" : TYPE_LABELS[f]}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="empty-state">
          {entries.length === 0 ? "Your journal is empty. Add your first entry." : "No entry of this type."}
        </p>
      ) : (
        <ul className="log-list">
          {shown.map((e) => (
            <LogRow key={e._id} entry={e} onReminderDone={markDone} />
          ))}
        </ul>
      )}
    </div>
  );
}

export default Journal;
