import { NavLink, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth.js";

function Navbar() {
  const linkClass = ({ isActive }) => (isActive ? "nav-link active" : "nav-link");
  const { user, logout } = useAuth();
  const navigate = useNavigate();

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
