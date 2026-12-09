import { useCallback, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "./useAuth.js";
import { selectEntries, update } from "../store/journalSlice.js";
import { apiFetch } from "../api.js";

// Custom hook (chapter 2): the logged-in survivor's journal entries,
// newest first. Every user page reads the journal through this hook.
export function useJournal() {
  const { user } = useAuth();
  const entries = useSelector(selectEntries);

  return useMemo(
    () =>
      entries
        .filter((e) => user && e.user === user._id)
        .sort((a, b) => b.actionDate.localeCompare(a.actionDate)),
    [entries, user]
  );
}

// The "Done" button of a reminder: PUT /api/logs/:id, then Redux.
// useCallback keeps the same function, so memo(LogRow) does not re-render.
export function useMarkReminderDone() {
  const dispatch = useDispatch();
  return useCallback(
    async (id) => {
      try {
        const entry = await apiFetch(`/logs/${id}`, { method: "PUT", body: { reminderDone: true } });
        dispatch(update(entry));
      } catch (err) {
        window.alert(err.message);
      }
    },
    [dispatch]
  );
}
