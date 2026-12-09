import { createContext } from "react";

// The shared box for the logged-in user (chapter 2, useContext).
// The Provider that fills it lives in AuthProvider.jsx.
export const AuthContext = createContext(null);
