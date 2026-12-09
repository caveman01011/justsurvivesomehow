import { useReducer } from "react";
import { AuthContext } from "./authContext.js";
import { users as mockUsers } from "../data/users.js";

// Phase 4 is a FAKE login on mock data: no server, no token yet.
// In phase 12 login() and register() call the API and keep the JWT instead.
const USER_KEY = "jss-user";
const USERS_KEY = "jss-users";

// Mock users plus the accounts created with Register (kept in localStorage).
function loadUsers() {
  const saved = localStorage.getItem(USERS_KEY);
  return saved ? JSON.parse(saved) : mockUsers;
}

// Never keep the password in the session.
function publicUser(user) {
  const { password, ...rest } = user; // eslint-disable-line no-unused-vars
  return rest;
}

// Pure function: (state, action) -> new state. No mutation (chapter 3).
function reducer(state, action) {
  switch (action.type) {
    case "login":
      return { ...state, user: action.user };
    case "logout":
      return { ...state, user: null };
    case "register":
      return { users: [...state.users, action.newUser], user: action.user };
    case "changeProfile":
      return { users: action.users, user: action.user };
    default:
      return state;
  }
}

function init() {
  const saved = localStorage.getItem(USER_KEY);
  return { users: loadUsers(), user: saved ? JSON.parse(saved) : null };
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, init);

  // Returns an error message, or null when it worked.
  function login(email, password) {
    const found = state.users.find(
      (u) => u.email === email.trim().toLowerCase() && u.password === password
    );
    if (!found) return "Wrong email or password.";
    if (!found.active) return "This account has been deactivated.";
    const user = publicUser(found);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    dispatch({ type: "login", user });
    return null;
  }

  function register({ name, email, password, region }) {
    const cleanEmail = email.trim().toLowerCase();
    if (state.users.some((u) => u.email === cleanEmail)) {
      return "An account with this email already exists.";
    }
    const newUser = {
      _id: `usr_${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      password,
      role: "user", // register never creates an admin
      region,
      active: true,
      createdAt: new Date().toISOString(),
    };
    const user = publicUser(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify([...state.users, newUser]));
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    dispatch({ type: "register", newUser, user });
    return null;
  }

  // Profile page: change own name and region (PUT /api/users/me in phase 12).
  function changeProfile({ name, region }) {
    const changes = { name: name.trim(), region };
    const users = state.users.map((u) => (u._id === state.user._id ? { ...u, ...changes } : u));
    const user = { ...state.user, ...changes };
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    dispatch({ type: "changeProfile", users, user });
  }

  function logout() {
    localStorage.removeItem(USER_KEY);
    dispatch({ type: "logout" });
  }

  return (
    <AuthContext.Provider value={{ user: state.user, login, register, changeProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
