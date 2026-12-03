import axios from "axios";

// Base URL points directly to the trainer's Express backend mounted at /api/users
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

// Normalize API and network errors into a consistent message for UI components
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const serverMessage = error.response?.data?.message;
    const networkMessage =
      error.code === "ERR_NETWORK"
        ? "Cannot connect to the backend server. Make sure Express is running on http://localhost:5000."
        : error.message;

    error.friendlyMessage =
      serverMessage || networkMessage || "Something went wrong. Please try again.";

    return Promise.reject(error);
  }
);

export default api;
