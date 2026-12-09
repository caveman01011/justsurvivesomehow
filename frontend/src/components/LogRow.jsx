import { memo } from "react";
import { Link } from "react-router";
import { TYPE_LABELS, STAGE_LABELS, isReminderDue } from "../store/journalSlice.js";

// One journal entry in a list. onReminderDone is optional: without it,
// no "Done" button is shown.
function LogRow({ entry, onReminderDone }) {
  const due = isReminderDue(entry);

  return (
    <li className="log-row">
      <div className="log-row__main">
        <Link to={`/dashboard/journal/${entry._id}`} className="log-row__title">
          {entry.title}
        </Link>
        <div className="tag-row">
          <span className={`log-type log-type--${entry.type}`}>{TYPE_LABELS[entry.type]}</span>
          {entry.type !== "note" && <span className="jss-tag">{STAGE_LABELS[entry.stage]}</span>}
          <span className="log-row__date">{entry.actionDate}</span>
        </div>
      </div>

      {entry.remindAt && (
        <div className={due ? "log-row__reminder due" : "log-row__reminder"}>
          <span>
            {entry.reminderDone ? "Reminder done" : `Reminder ${entry.remindAt}`}
          </span>
          {onReminderDone && !entry.reminderDone && (
            <button type="button" className="filter-chip" onClick={() => onReminderDone(entry._id)}>
              Done
            </button>
          )}
        </div>
      )}
    </li>
  );
}

// memo: a row re-renders only when its entry or its handler changes.
export default memo(LogRow);
