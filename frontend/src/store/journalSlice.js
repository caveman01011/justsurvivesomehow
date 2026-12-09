import { createSlice } from "@reduxjs/toolkit";

// The survivor's journal: shelters built, crops planted, livestock kept,
// hunts and notes. It is business data used by many pages (navbar badge,
// dashboard, journal list), so it lives in Redux, not in a component (chapter 3).
//
// The API is the source of truth: a page calls apiFetch, then dispatches
// what the server sent back. "load" gets GET /api/logs/mine (see Layout.jsx).

const initialState = {
  entries: [],
  loaded: false, // true once GET /api/logs/mine has answered
};

// The API sends full ISO dates; the pages show and compare "YYYY-MM-DD".
function day(date) {
  return date ? String(date).slice(0, 10) : null;
}

// One log from the API, with its dates cut to days.
function toEntry(log) {
  return {
    ...log,
    actionDate: day(log.actionDate),
    remindAt: day(log.remindAt),
    history: (log.history || []).map((h) => ({ ...h, date: day(h.date) })),
  };
}

const journalSlice = createSlice({
  name: "journal",
  initialState,
  reducers: {
    // action.payload: the list from GET /api/logs/mine ([] on logout).
    load(state, action) {
      state.entries = action.payload.map(toEntry);
      state.loaded = true;
    },

    // action.payload: the entry POST /api/logs created.
    // Redux Toolkit uses Immer, so "push" here does not mutate the real state.
    add(state, action) {
      state.entries.push(toEntry(action.payload));
    },

    // action.payload: the entry PUT /api/logs/:id sent back. A new stage is
    // already in its history: the server adds it.
    update(state, action) {
      const index = state.entries.findIndex((e) => e._id === action.payload._id);
      if (index !== -1) state.entries[index] = toEntry(action.payload);
    },

    // action.payload: the _id DELETE /api/logs/:id removed.
    remove(state, action) {
      state.entries = state.entries.filter((e) => e._id !== action.payload);
    },
  },
});

export const { load, add, update, remove } = journalSlice.actions;
export default journalSlice.reducer;

// ---------- Selectors: read the journal from any component ----------

export function selectEntries(state) {
  return state.journal.entries;
}

export function selectLoaded(state) {
  return state.journal.loaded;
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
