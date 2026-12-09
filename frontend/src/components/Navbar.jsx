import { NavLink } from "react-router";

function Navbar() {
  const linkClass = ({ isActive }) => (isActive ? "nav-link active" : "nav-link");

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
          <NavLink to="/login" className={linkClass}>
            Login
          </NavLink>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
