import { configureStore } from "@reduxjs/toolkit";
import journalReducer from "./journalSlice.js";
import { logs as mockLogs } from "../data/logs.js";

// Phase 5: no server yet, so the journal starts from the mock logs and is
// saved in localStorage after each change (like the users in AuthProvider).
// Phase 12 removes this: the journal then comes from the API.
const JOURNAL_KEY = "jss-journal";

function loadJournal() {
  const saved = localStorage.getItem(JOURNAL_KEY);
  return { entries: saved ? JSON.parse(saved) : mockLogs };
}

export const store = configureStore({
  reducer: {
    journal: journalReducer,
  },
  preloadedState: {
    journal: loadJournal(),
  },
});

store.subscribe(() => {
  localStorage.setItem(JOURNAL_KEY, JSON.stringify(store.getState().journal.entries));
});
