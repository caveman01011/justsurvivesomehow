import { useContext } from "react";
import { AuthContext } from "../context/authContext.js";

// Shortcut so components write useAuth() instead of useContext(AuthContext),
// like the course's useCart() (chapter 3).
export function useAuth() {
  return useContext(AuthContext);
}
