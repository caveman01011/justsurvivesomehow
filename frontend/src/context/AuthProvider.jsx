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
    case "setUsers":
      return { ...state, users: action.users };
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

  // Returns { error } when it failed, { user } when it worked
  // (like the API's { token, user } answer in phase 12).
  function login(email, password) {
    const found = state.users.find(
      (u) => u.email === email.trim().toLowerCase() && u.password === password
    );
    if (!found) return { error: "Wrong email or password." };
    if (!found.active) return { error: "This account has been deactivated." };
    const user = publicUser(found);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    dispatch({ type: "login", user });
    return { user };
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

  // ---------- Admin only (PUT /api/users/:id/role, /:id/active, DELETE) ----------
  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    dispatch({ type: "setUsers", users });
  }

  function setRole(id, role) {
    saveUsers(state.users.map((u) => (u._id === id ? { ...u, role } : u)));
  }

  function setActive(id, active) {
    saveUsers(state.users.map((u) => (u._id === id ? { ...u, active } : u)));
  }

  function deleteUser(id) {
    saveUsers(state.users.filter((u) => u._id !== id));
  }

  function logout() {
    localStorage.removeItem(USER_KEY);
    dispatch({ type: "logout" });
  }

  return (
    <AuthContext.Provider
      value={{
        user: state.user,
        users: state.users.map(publicUser),
        login,
        register,
        changeProfile,
        logout,
        setRole,
        setActive,
        deleteUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
