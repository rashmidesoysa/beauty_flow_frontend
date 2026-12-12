import { createContext, useContext, useState, useCallback } from "react";
import api from "../api/axios";
import toast from "react-hot-toast";
import { errorMessage } from "../utils/errors";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

const readStoredAdmin = () => {
  try {
    const token = localStorage.getItem("admin_token");
    const user = JSON.parse(localStorage.getItem("admin_user") || "null");
    return token && user?.user_type === "A" ? user : null;
  } catch {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_user");
    return null;
  }
};

/** Admin session. Admin accounts are created by other admins (Admin users page), not self-registration. */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readStoredAdmin);

  const login = useCallback(async (credentials) => {
    try {
      const { data } = await api.post("/api/admin/login", credentials);
      if (!data.token || data.user?.user_type !== "A") {
        toast.error("Access denied. Admin privileges required.");
        return { success: false };
      }
      localStorage.setItem("admin_token", data.token);
      localStorage.setItem("admin_user", JSON.stringify(data.user));
      setUser(data.user);
      toast.success(data.message || "Login successful");
      return { success: true };
    } catch (error) {
      const message = error.response?.status === 401 ? "Invalid email or password" : errorMessage(error, "Login failed. Please try again.");
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      if (localStorage.getItem("admin_token")) await api.post("/api/admin/logout");
    } catch {
      /* token may already be invalid */
    } finally {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_user");
      setUser(null);
      toast.success("Logged out successfully");
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading: false, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};
