import { configureStore } from "@reduxjs/toolkit";
import journalReducer, { JOURNAL_KEY } from "./journalSlice.js";

export const store = configureStore({
  reducer: { journal: journalReducer },
});

// Offline workaround: every change is saved in the browser, so the journal
// survives a refresh and works with no network. Phase 14 adds the sync queue.
store.subscribe(() => {
  localStorage.setItem(JOURNAL_KEY, JSON.stringify(store.getState().journal.items));
});
