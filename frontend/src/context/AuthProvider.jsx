import { useEffect, useReducer } from "react";
import { AuthContext } from "./authContext.js";
import { apiFetch, TOKEN_KEY } from "../api.js";

// The logged-in user and their JWT. The token goes in localStorage and
// apiFetch sends it as "Authorization: Bearer <token>" on every call.
const USER_KEY = "jss-user";

// Some answers populate the region (an object), others send its id.
// The app always keeps the id in user.region.
function cleanUser(user) {
  return { ...user, region: user.region?._id ?? user.region ?? null };
}

// The token's payload is readable without the secret: check its expiry
// so an old session does not look logged in.
function tokenExpired(token) {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

// Pure function: (state, action) -> new state. No mutation (chapter 3).
function reducer(state, action) {
  switch (action.type) {
    case "login":
      return { user: action.user };
    case "logout":
      return { user: null };
    default:
      return state;
  }
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function init() {
  const token = localStorage.getItem(TOKEN_KEY);
  const saved = localStorage.getItem(USER_KEY);
  if (!token || !saved || tokenExpired(token)) {
    clearSession();
    return { user: null };
  }
  return { user: JSON.parse(saved) };
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, init);

  function keepSession(token, user) {
    const clean = cleanUser(user);
    if (token) localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(clean));
    dispatch({ type: "login", user: clean });
    return clean;
  }

  function logout() {
    clearSession();
    dispatch({ type: "logout" });
  }

  // apiFetch fires this event when the server answers 401 to our token
  // (it expires after JWT_EXPIRE, 1 h by default).
  useEffect(() => {
    function handleUnauthorized() {
      clearSession();
      dispatch({ type: "logout" });
    }
    window.addEventListener("jss-unauthorized", handleUnauthorized);
    return () => window.removeEventListener("jss-unauthorized", handleUnauthorized);
  }, []);

  // POST /api/users/login. Returns { user } when it worked, { error } otherwise.
  async function login(email, password) {
    try {
      const { token, user } = await apiFetch("/users/login", {
        method: "POST",
        body: { email, password },
      });
      return { user: keepSession(token, user) };
    } catch (err) {
      return { error: err.message };
    }
  }

  // POST /api/users/register. Returns an error message, or null when it worked.
  async function register({ name, email, password, region }) {
    try {
      const { token, user } = await apiFetch("/users/register", {
        method: "POST",
        body: { name: name.trim(), email, password, region },
      });
      keepSession(token, user);
      return null;
    } catch (err) {
      return err.message;
    }
  }

  // PUT /api/users/me: change own name and region. Returns an error message or null.
  async function changeProfile({ name, region }) {
    try {
      const user = await apiFetch("/users/me", {
        method: "PUT",
        body: { name: name.trim(), region },
      });
      keepSession(null, user);
      return null;
    } catch (err) {
      return err.message;
    }
  }

  return (
    <AuthContext.Provider value={{ user: state.user, login, register, changeProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
