import { NavLink, Outlet } from "react-router";

// The survivor's sub-menu. Nested routes (chapter 3): each child page
// of /dashboard renders where the <Outlet /> is.
const LINKS = [
  { to: "/dashboard", label: "Overview", end: true },
  { to: "/dashboard/journal", label: "Journal" },
  { to: "/dashboard/reminders", label: "Reminders" },
  { to: "/dashboard/suggestions", label: "Suggestions" },
  { to: "/dashboard/profile", label: "Profile" },
];

function UserLayout() {
  const tabClass = ({ isActive }) => (isActive ? "jss-tab active" : "jss-tab");

  return (
    <div className="user-area">
      <nav className="jss-tabs" aria-label="Survivor menu">
        {LINKS.map((link) => (
          <NavLink key={link.to} to={link.to} end={link.end} className={tabClass}>
            {link.label}
          </NavLink>
        ))}
      </nav>
      <div className="user-area__body">
        <Outlet />
      </div>
    </div>
  );
}

export default UserLayout;
