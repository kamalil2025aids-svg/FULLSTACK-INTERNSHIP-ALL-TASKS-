import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "/api/users";

/** Parses a JSON response body when present; returns null for non-JSON responses. */
async function parseJsonSafe(response) {
  const contentType = response.headers.get("content-type") || "";
  return contentType.includes("application/json") ? response.json() : null;
}

/** Fetches all users and extracts the array from supported response shapes. */
async function requestUsers() {
  const response = await fetch(API_URL);
  const data = await parseJsonSafe(response);

  if (!response.ok) {
    throw new Error(data?.message || `Failed to fetch users (HTTP ${response.status})`);
  }

  return Array.isArray(data) ? data : data?.data || data?.users || [];
}

function App() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    age: "",
    role: "student",
  });

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch all users
  const fetchUsers = async () => {
    try {
      const list = await requestUsers();
      setUsers(list);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  // Load users when page opens
  useEffect(() => {
    let active = true;

    requestUsers()
      .then((list) => {
        if (active) {
          setUsers(list);
        }
      })
      .catch((error) => {
        if (active) {
          console.error("Error fetching users:", error);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // Manage form data
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Create new user
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          age: Number(formData.age),
        }),
      });

      const data = await parseJsonSafe(response);

      if (!response.ok) {
        alert(data?.message || `Failed to create user (HTTP ${response.status})`);
        return;
      }

      alert("User created successfully!");

      setFormData({
        name: "",
        email: "",
        age: "",
        role: "student",
      });

      fetchUsers();
    } catch (error) {
      console.error("Error creating user:", error);
      alert("Server connection failed");
    } finally {
      setLoading(false);
    }
  };

  // Delete user
  const handleDelete = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        alert("Failed to delete user");
        return;
      }

      fetchUsers();
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  return (
    <div className="app">
      <h1>User Management System</h1>
      <p className="subtitle">Create and manage users</p>

      <div className="container">
        {/* Add User Form */}
        <div className="form-section">
          <h2>Add New User</h2>

          <form onSubmit={handleSubmit}>
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              placeholder="Enter your name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <label>Email</label>
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label>Age</label>
            <input
              type="number"
              name="age"
              placeholder="Enter age"
              value={formData.age}
              onChange={handleChange}
              required
            />

            <label>Role</label>
            <input
              type="text"
              name="role"
              value={formData.role}
              readOnly
            />

            <button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create User"}
            </button>
          </form>
        </div>

        {/* User List */}
        <div className="users-section">
          <h2>All Users ({users.length})</h2>

          {users.length === 0 ? (
            <p>No users found.</p>
          ) : (
            users.map((user) => (
              <div className="user-card" key={user._id || user.user_id}>
                <div>
                  <h3>{user.name}</h3>
                  <p>{user.email}</p>
                  <p>Age: {user.age}</p>
                  {user.role && <p>Role: {user.role}</p>}
                </div>

                <button
                  className="delete-btn"
                  onClick={() => handleDelete(user._id || user.user_id)}
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default App;