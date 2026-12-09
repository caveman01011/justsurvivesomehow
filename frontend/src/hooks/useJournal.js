import { useMemo } from "react";
import { useSelector } from "react-redux";
import { useAuth } from "./useAuth.js";
import { selectEntries } from "../store/journalSlice.js";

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
