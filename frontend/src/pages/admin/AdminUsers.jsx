import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../../hooks/useAuth.js";
import { remove, selectEntries } from "../../store/journalSlice.js";
import { db } from "../../data/db.js";

function AdminUsers() {
  const { user: me, users, setRole, setActive, deleteUser } = useAuth();
  const logs = useSelector(selectEntries);
  const dispatch = useDispatch();

  const regionName = (id) => db.regions.find((r) => r._id === id)?.name || "None";

  function handleDelete(u) {
    if (!window.confirm(`Delete ${u.name} and their journal?`)) return;
    // Like DELETE /api/users/:id: the user's logs go with them.
    logs.filter((l) => l.user === u._id).forEach((l) => dispatch(remove(l._id)));
    deleteUser(u._id);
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
                  <td>{regionName(u.region)}</td>
                  <td>
                    <select
                      className="jss-input jss-input--sm"
                      aria-label={`Role of ${u.name}`}
                      value={u.role}
                      disabled={isMe}
                      onChange={(e) => setRole(u._id, e.target.value)}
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
                        <button type="button" className="filter-chip" onClick={() => setActive(u._id, !u.active)}>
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
