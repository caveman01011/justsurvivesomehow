import { NavLink, Outlet } from "react-router";

// The admin sub-menu; each child page of /admin renders in the <Outlet />.
const LINKS = [
  { to: "/admin", label: "Overview", end: true },
  { to: "/admin/regions", label: "Regions" },
  { to: "/admin/resources", label: "Resources" },
  { to: "/admin/shelters", label: "Shelters" },
  { to: "/admin/suggestions", label: "Suggestions" },
  { to: "/admin/users", label: "Users" },
];

function AdminLayout() {
  const tabClass = ({ isActive }) => (isActive ? "jss-tab active" : "jss-tab");

  return (
    <div className="user-area">
      <nav className="jss-tabs" aria-label="Admin menu">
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

export default AdminLayout;
