import { NavLink } from "react-router";

function Navbar() {
  const lien = ({ isActive }) => (isActive ? "lien actif" : "lien");

  return (
    <nav>
      <NavLink to="/" end className={lien}>
        JSS
      </NavLink>
      <NavLink to="/regions" className={lien}>
        Régions
      </NavLink>
      <NavLink to="/login" className={lien}>
        Connexion
      </NavLink>
    </nav>
  );
}

export default Navbar;