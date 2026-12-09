import { NavLink } from "react-router";

function NotFound() {
  return (
    <section className="not-found">
      <h1>404: page not found</h1>
      <p className="hand-note">This path leads nowhere. Even in the wild, you can go back.</p>
      <NavLink to="/" className="jss-btn">
        Back to the camp
      </NavLink>
    </section>
  );
}

export default NotFound;
