import { createSlice } from "@reduxjs/toolkit";
import { logs as mockLogs } from "../data/logs.js";

// The journal of every survivor, kept in Redux (chapter 3, Redux Toolkit).
// Phase 12 loads it from the API instead of the mock file.
export const JOURNAL_KEY = "jss-journal";

function loadItems() {
  const saved = localStorage.getItem(JOURNAL_KEY);
  return saved ? JSON.parse(saved) : mockLogs;
}

const journalSlice = createSlice({
  name: "journal",
  initialState: { items: loadItems() },
  reducers: {
    // Immer lets us write "push" and "=": it makes the copy for us.
    add(state, action) {
      state.items.push(action.payload);
    },
    update(state, action) {
      const { _id, changes } = action.payload;
      const log = state.items.find((l) => l._id === _id);
      if (log) Object.assign(log, changes);
    },
    changeStage(state, action) {
      const { _id, stage, date } = action.payload;
      const log = state.items.find((l) => l._id === _id);
      if (log && log.stage !== stage) {
        log.stage = stage;
        log.history.push({ stage, date });
      }
    },
    markReminderDone(state, action) {
      const log = state.items.find((l) => l._id === action.payload);
      if (log) log.reminderDone = true;
    },
    remove(state, action) {
      state.items = state.items.filter((l) => l._id !== action.payload);
    },
  },
});

export const { add, update, changeStage, markReminderDone, remove } = journalSlice.actions;
export default journalSlice.reducer;

// Selector: the whole list. Filter it in the component with useMemo,
// so useSelector always gets the same array back between renders.
export const selectJournal = (state) => state.journal.items;
