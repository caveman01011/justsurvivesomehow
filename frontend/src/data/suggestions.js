// Mock store for user suggestions (phase 6). They are resources with
// status "pending", kept in localStorage so the admin pages of phase 7 can
// read and approve them. Phase 12 replaces this with
// POST /api/resources/suggestions and GET /api/resources/mine.
const KEY = "jss-suggestions";

export function loadSuggestions() {
  const saved = localStorage.getItem(KEY);
  return saved ? JSON.parse(saved) : [];
}

export function saveSuggestions(list) {
  localStorage.setItem(KEY, JSON.stringify(list));
}
