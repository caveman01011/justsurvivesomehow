// Small date helpers for reminders. Dates are "YYYY-MM-DD" strings,
// so they compare correctly as plain strings.

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function addDays(dateString, days) {
  const d = new Date(dateString + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// A reminder counts when it is not done and falls before the end of the
// coming week (overdue ones included).
export function isDue(log, now = today()) {
  return Boolean(log.remindAt) && !log.reminderDone && log.remindAt <= addDays(now, 7);
}

export function isOverdue(log, now = today()) {
  return isDue(log, now) && log.remindAt < now;
}
