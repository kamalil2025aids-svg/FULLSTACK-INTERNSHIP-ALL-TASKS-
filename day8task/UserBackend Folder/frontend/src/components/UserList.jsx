function UserList({ users, loading, onEdit, onDelete }) {
  return (
    <section className="list-section">
      <h2 className="section-heading">All Users ({users.length})</h2>

      {loading ? (
        <p className="status-text">Loading users...</p>
      ) : users.length === 0 ? (
        <p className="status-text">No users found.</p>
      ) : (
        <div className="user-list">
          {users.map((user) => (
            <div key={user._id} className="user-row">
              <div className="user-info">
                {user.imageUrl ? (
                  <img
                    src={user.imageUrl}
                    alt={user.name}
                    className="user-avatar"
                  />
                ) : (
                  <div className="user-avatar-fallback">
                    {user.name?.slice(0, 2).toUpperCase() || "U"}
                  </div>
                )}

                <div className="user-details">
                  <div className="user-name-line">
                    <strong>{user.name}</strong>
                    <span className="role-tag">{user.role || "student"}</span>
                  </div>
                  <p className="user-subtext">
                    {user.email} · Age: {user.age}
                  </p>
                  {user.imageUrl ? (
                    <p className="user-image-url">
                      Image URL:{" "}
                      <a
                        href={user.imageUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="image-url-link"
                      >
                        {user.imageUrl}
                      </a>
                    </p>
                  ) : (
                    <p className="user-image-url text-none">
                      Image URL: No image uploaded
                    </p>
                  )}
                </div>
              </div>

              <div className="user-actions">
                <button
                  type="button"
                  className="btn-small btn-edit"
                  onClick={() => onEdit(user)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn-small btn-delete"
                  onClick={() => onDelete(user)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default UserList;
