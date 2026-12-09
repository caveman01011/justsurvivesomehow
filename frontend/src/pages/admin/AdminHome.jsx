import { useAuth } from "../../hooks/useAuth.js";

// Placeholder for the admin dashboard. Phase 7 replaces it with
// AdminLayout, the stats and the CRUD pages.
function AdminHome() {
  const { user } = useAuth();

  return (
    <div className="page-head">
      <p className="overline">Admin dashboard</p>
      <h1>Hello, {user.name}</h1>
      <p className="hand-note">Stats, dataset and user management arrive in phase 7.</p>
    </div>
  );
}

export default AdminHome;
