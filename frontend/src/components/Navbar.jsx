import { NavLink, useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { useAuth } from "../hooks/useAuth.js";
import { selectJournal } from "../store/journalSlice.js";
import { isDue } from "../utils/reminders.js";

function Navbar() {
  const linkClass = ({ isActive }) => (isActive ? "nav-link active" : "nav-link");
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // useSelector reads the store; the badge re-renders when the journal changes.
  // It returns a number, so the comparison between renders is cheap.
  const dueCount = useSelector((state) =>
    user ? selectJournal(state).filter((l) => l.user === user._id && isDue(l)).length : 0
  );

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="site-header jss-wood">
      <nav className="navbar">
        <NavLink to="/" end className="brand">
          <img src="/icons/camp/ember-brazier.png" alt="" className="brand__icon" />
          JSS
        </NavLink>
        <div className="navbar__links">
          <NavLink to="/regions" className={linkClass}>
            Regions
          </NavLink>
          {user ? (
            <>
              <NavLink to="/dashboard" className={linkClass}>
                Dashboard
                {dueCount > 0 && (
                  <span className="nav-badge" aria-label={`${dueCount} reminders due`}>
                    {dueCount}
                  </span>
                )}
              </NavLink>
              {user.role === "admin" && (
                <NavLink to="/admin" className={linkClass}>
                  Admin
                </NavLink>
              )}
              <button type="button" className="nav-link nav-button" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <NavLink to="/login" className={linkClass}>
              Login
            </NavLink>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
