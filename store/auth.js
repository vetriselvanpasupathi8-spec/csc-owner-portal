import { create } from "zustand";
import axios from "../utils/axios";

const useAuthStore = create((set, get) => ({
  user: null,
  isAuthenticated: false,
  token: null,
  isInitialized: false,
  error: null,
  loading: false,

  login: async (userName, password) => {
    set({ error: null, loading: true });
    try {
      const response = await axios.post("/owner/login", {
        userName,
        password,
      });

      if (response.data.success) {
        // Create user object from token payload or use provided userName
        const userObject = response.data.user || {
          name: userName,
          role: "owner",
        };

        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(userObject));
        set({
          isAuthenticated: true,
          token: response.data.token,
          error: null,
          user: userObject,
          loading: false,
          isInitialized: true,
        });
        return { success: true };
      } else {
        set({
          error: response.data.message || "Login failed",
          loading: false,
        });
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Something went wrong!";
      set({ error: errorMessage, loading: false });
      return { success: false, message: errorMessage };
    }
  },

  logout: (router) => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    set({
      isAuthenticated: false,
      token: null,
      error: null,
      user: null,
      loading: false,
    });
    if (router) {
      router.push("/login");
    }
  },

  checkAuthentication: () => {
    try {
      const token = localStorage.getItem("token");
      const user = localStorage.getItem("user");

      if (token && user) {
        const userData = JSON.parse(user);
        set({
          isAuthenticated: true,
          token,
          error: null,
          user: userData,
          isInitialized: true,
        });
        return true;
      } else {
        set({
          isAuthenticated: false,
          token: null,
          user: null,
          isInitialized: true,
        });
        return false;
      }
    } catch (error) {
      console.error("Error parsing user data:", error);
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      set({
        isAuthenticated: false,
        token: null,
        user: null,
        isInitialized: true,
        error: "Session expired",
      });
      return false;
    }
  },

  clearError: () => {
    set({ error: null });
  },

  setInitialized: () => {
    set({ isInitialized: true });
  },
}));

export default useAuthStore;
