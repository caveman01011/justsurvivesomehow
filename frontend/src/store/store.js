import { configureStore } from "@reduxjs/toolkit";
import journalReducer from "./journalSlice.js";

// The journal starts empty; Layout.jsx fills it from GET /api/logs/mine
// once a user is logged in.
export const store = configureStore({
  reducer: {
    journal: journalReducer,
  },
});
