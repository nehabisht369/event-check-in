import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api";

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 seconds timeout
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Important for CORS with credentials
});

// Request interceptor to add token to headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("auth_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle CORS errors
    if (error.code === "ERR_NETWORK" || error.message.includes("CORS")) {
      console.error("CORS Error:", error.message);
      throw new Error(
        "Network error: Please check if the backend server is running and CORS is configured correctly."
      );
    }

    // Handle token expiration
    if (error.response?.status === 401) {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("auth_user");
      window.location.href = "/login";
    }

    // Handle other HTTP errors
    if (error.response?.status >= 400) {
      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.message ||
        "An error occurred";
      throw new Error(errorMessage);
    }

    return Promise.reject(error);
  }
);

// API endpoints
export const authAPI = {
  // Organizer authentication
  loginOrganizer: (email, password) =>
    api.post("/auth/login", { email, password }),
  registerOrganizer: (data) => api.post("/auth/register", data),
  getProfile: () => api.get("/auth/profile"),
  updateProfile: (data) => api.put("/auth/profile", data),
  changePassword: (data) => api.put("/auth/change-password", data),
};

export const participantAPI = {
  // Participant authentication
  loginParticipant: (email, password) =>
    api.post("/participants/login", { email, password }),
  registerParticipant: (data) => api.post("/participants/register", data),
  getProfile: () => api.get("/participants/profile"),
  updateProfile: (data) => api.put("/participants/profile", data),
  changePassword: (data) => api.put("/participants/change-password", data),
};

export const registerAPI = {
  // Unified registration
  registerUser: (data) => api.post("/register/", data),
  registerOrganizer: (data) => api.post("/register/organizer", data),
  registerParticipant: (data) => api.post("/register/participant", data),
  getStats: () => api.get("/register/stats"),
};

export const eventAPI = {
  createEvent: (data) => api.post("/events/", data),
  getAllEvents: (params) => api.get("/events/", { params }),
  getEventById: (id) => api.get(`/events/${id}`),
  updateEvent: (id, data) => api.put(`/events/${id}`, data),
  deleteEvent: (id) => api.delete(`/events/${id}`),
  getEventStats: (id) => api.get(`/events/${id}/stats`),
  getUpcomingEvents: (params) => api.get("/events/upcoming", { params }),
  searchEvents: (params) => api.get("/events/search", { params }),
  cloneEvent: (id) => api.post(`/events/${id}/clone`),
  getEventAnalytics: (id) => api.get(`/events/${id}/analytics`),
};

export const attendeeAPI = {
  registerAttendee: (data) => api.post("/attendees/register", data),
  checkInAttendee: (data) => api.post("/attendees/checkin", data),
  getAllAttendees: (params) => api.get("/attendees/", { params }),
  getAttendeeById: (id) => api.get(`/attendees/${id}`),
  updateAttendee: (id, data) => api.put(`/attendees/${id}`, data),
  deleteAttendee: (id) => api.delete(`/attendees/${id}`),
  getStats: () => api.get("/attendees/stats"),
  bulkRegisterAttendees: (data) => api.post("/attendees/bulk-register", data),
  exportAttendees: (params) => api.get("/attendees/export", { params }),
  getAttendeeHistory: (params) => api.get("/attendees/history", { params }),
};

export const insightsAPI = {
  getInsights: (params) => api.get("/insights/", { params }),
  getEventInsights: (eventId) => api.get(`/insights/?eventId=${eventId}`),
};

// Utility functions
export const testConnection = () => api.get("/health");
export const testCORS = () => api.get("/cors-test");

export default api;
