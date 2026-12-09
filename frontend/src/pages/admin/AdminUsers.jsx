import { useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { useFetch } from "../../hooks/useFetch.js";
import { apiFetch } from "../../api.js";
import Loader from "../../components/Loader.jsx";

function AdminUsers() {
  const { user: me } = useAuth();
  // GET /api/users: the region of each user is populated.
  const { data, loading, error: loadError, setData: setUsers } = useFetch("/users");
  const users = data || [];
  const [error, setError] = useState(null);

  // PUT /api/users/:id/role or /:id/active, then show the new value.
  async function change(u, field, value) {
    try {
      const saved = await apiFetch(`/users/${u._id}/${field}`, {
        method: "PUT",
        body: { [field]: value },
      });
      setUsers(users.map((x) => (x._id === u._id ? { ...x, [field]: saved[field] } : x)));
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }

  // DELETE /api/users/:id: the server deletes their journal too.
  async function handleDelete(u) {
    if (!window.confirm(`Delete ${u.name} and their journal?`)) return;
    try {
      await apiFetch(`/users/${u._id}`, { method: "DELETE" });
      setUsers(users.filter((x) => x._id !== u._id));
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <div className="page-head">
        <p className="overline">Accounts</p>
        <h1>Users</h1>
        <p className="page-head__lead">
          A deactivated user can no longer log in. You can't change your own account here.
        </p>
      </div>

      {error && <p className="form-error">{error}</p>}
      {(loading || loadError) && <Loader error={loadError} />}

      <div className="table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Region</th>
              <th>Role</th>
              <th>Status</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const isMe = u._id === me._id;
              return (
                <tr key={u._id} className={u.active ? undefined : "is-inactive"}>
                  <td>
                    {u.name}
                    {isMe && <span className="jss-tag admin-table__me">you</span>}
                  </td>
                  <td>{u.email}</td>
                  <td>{u.region?.name || "None"}</td>
                  <td>
                    <select
                      className="jss-input jss-input--sm"
                      aria-label={`Role of ${u.name}`}
                      value={u.role}
                      disabled={isMe}
                      onChange={(e) => change(u, "role", e.target.value)}
                    >
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td>
                    <span className={`status-tag status-tag--${u.active ? "approved" : "rejected"}`}>
                      {u.active ? "active" : "inactive"}
                    </span>
                  </td>
                  <td className="admin-table__actions">
                    {!isMe && (
                      <>
                        <button type="button" className="filter-chip" onClick={() => change(u, "active", !u.active)}>
                          {u.active ? "Deactivate" : "Activate"}
                        </button>
                        <button type="button" className="filter-chip filter-chip--danger" onClick={() => handleDelete(u)}>
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminUsers;
