// One place to call the API: base URL + Bearer token + JSON (chapter 4,
// "le parcours d'un token"). Pages call apiFetch("/regions") instead of
// repeating the fetch options everywhere.
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export const TOKEN_KEY = "jss-token";

// Messages for answers that carry no JSON body (e.g. res.sendStatus(404)).
const STATUS_MESSAGES = {
  401: "Please log in again.",
  403: "You are not allowed to do this.",
  404: "Not found.",
};

// apiFetch(path, { method, body, signal }) -> the parsed JSON, or null for 204.
// Throws an Error whose message is the server's "message" when it fails.
export async function apiFetch(path, { method = "GET", body, signal } = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (err) {
    if (err.name === "AbortError") throw err;
    throw new Error("Can't reach the server. Is the API running?", { cause: err });
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    // An expired or invalid token: AuthProvider listens and logs out.
    if (res.status === 401 && token) window.dispatchEvent(new Event("jss-unauthorized"));
    throw new Error(data?.message || STATUS_MESSAGES[res.status] || `Request failed (${res.status}).`);
  }
  return data;
}
