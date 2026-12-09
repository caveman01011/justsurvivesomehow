import { createSlice } from "@reduxjs/toolkit";

// The survivor's journal: shelters built, crops planted, livestock kept,
// hunts and notes. It is business data used by many pages (navbar badge,
// dashboard, journal list), so it lives in Redux, not in a component (chapter 3).
//
// Phase 5: the entries start from the mock logs (see store.js).
// Phase 12: "load" receives the entries from GET /api/logs/mine instead.

const initialState = {
  entries: [],
};

// Today's date as "YYYY-MM-DD", the format used in the mock data.
function today() {
  return new Date().toISOString().slice(0, 10);
}

const journalSlice = createSlice({
  name: "journal",
  initialState,
  reducers: {
    // Replace every entry, e.g. with the list the API sends back.
    load(state, action) {
      state.entries = action.payload;
    },

    // action.payload: the new entry without _id, stage or history.
    // Redux Toolkit uses Immer, so "push" here does not mutate the real state.
    add(state, action) {
      const date = today();
      state.entries.push({
        shelter: null,
        resource: null,
        quantity: 1,
        notes: "",
        remindAt: null,
        reminderDone: false,
        actionDate: date,
        ...action.payload,
        _id: `log_${Date.now()}`,
        stage: action.payload.stage || "start",
        history: [{ stage: action.payload.stage || "start", date }],
        createdAt: new Date().toISOString(),
      });
    },

    // action.payload: { _id, changes } with the fields to overwrite
    // (quantity, notes, remindAt, reminderDone).
    update(state, action) {
      const entry = state.entries.find((e) => e._id === action.payload._id);
      if (entry) Object.assign(entry, action.payload.changes);
    },

    // action.payload: { _id, stage }. Each new stage is added to history,
    // which drives the growth timeline.
    changeStage(state, action) {
      const entry = state.entries.find((e) => e._id === action.payload._id);
      if (entry && entry.stage !== action.payload.stage) {
        entry.stage = action.payload.stage;
        entry.history.push({ stage: action.payload.stage, date: today() });
      }
    },

    // action.payload: the _id to delete.
    remove(state, action) {
      state.entries = state.entries.filter((e) => e._id !== action.payload);
    },
  },
});

export const { load, add, update, changeStage, remove } = journalSlice.actions;
export default journalSlice.reducer;

// ---------- Selectors: read the journal from any component ----------

export function selectEntries(state) {
  return state.journal.entries;
}

// A reminder is due when it is not done and its date is overdue
// or within the next 7 days (same rule as GET /api/logs/reminders).
export function isReminderDue(entry) {
  if (!entry.remindAt || entry.reminderDone) return false;
  const inAWeek = new Date();
  inAWeek.setDate(inAWeek.getDate() + 7);
  return new Date(entry.remindAt) <= inAWeek;
}

// Returns a number, so the navbar only re-renders when the count changes.
export function selectDueCount(state, userId) {
  return state.journal.entries.filter((e) => e.user === userId && isReminderDue(e)).length;
}

// ---------- Words shown for the journal enums ----------

export const TYPE_LABELS = {
  shelter: "Shelter",
  crop: "Crop",
  livestock: "Livestock",
  hunt_fish: "Hunt or catch",
  note: "Note",
};

// In order: the growth timeline and the stage buttons follow this list.
export const STAGES = ["start", "growth", "mature", "harvest", "done"];

export const STAGE_LABELS = {
  start: "Started",
  growth: "Growing",
  mature: "Mature",
  harvest: "Harvest",
  done: "Done",
};
