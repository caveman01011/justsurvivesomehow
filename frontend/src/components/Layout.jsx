import { useEffect } from "react";
import { Outlet } from "react-router";
import { useDispatch } from "react-redux";
import Navbar from "./Navbar.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { load } from "../store/journalSlice.js";
import { apiFetch } from "../api.js";

function Layout() {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const userId = user?._id;

  // Fill the Redux journal from the API when someone logs in, and empty it
  // on logout, so the navbar badge and the dashboard always match the user.
  useEffect(() => {
    if (!userId) {
      dispatch(load([]));
      return;
    }
    const controller = new AbortController();
    apiFetch("/logs/mine", { signal: controller.signal })
      .then((logs) => dispatch(load(logs)))
      .catch((err) => {
        if (err.name !== "AbortError") console.error("Journal not loaded:", err.message);
      });
    return () => controller.abort();
  }, [userId, dispatch]);

  return (
    <div className="app">
      <Navbar />
      <main className="page">
        <Outlet />
      </main>
      <footer className="site-footer jss-wood">
        <p>JSS: Just Survive Somehow</p>
        <p className="site-footer__note">
          A study project, not survival advice. When in doubt, don't eat it.
        </p>
      </footer>
    </div>
  );
}

export default Layout;
