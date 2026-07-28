import { create } from "zustand";
import axios from "../utils/axios";

const useSubscriptionStore = create((set, get) => ({
  subscriptions: [],
  loading: false,
  error: null,

  fetchSubscriptions: async () => {
    set({ error: null, loading: true });
    try {
      const response = await axios.get("/owner/subscriptions");
      set({
        subscriptions: Array.isArray(response.data) ? response.data : [],
        loading: false,
        error: null,
      });
      return { success: true, data: response.data };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to fetch subscriptions";
      set({ error: errorMessage, loading: false, subscriptions: [] });
      return { success: false, message: errorMessage };
    }
  },

  getSubscriptionById: async (id) => {
    set({ error: null, loading: true });
    try {
      const existing = get().subscriptions.find((item) => item.id === id);
      if (existing) {
        set({ loading: false, error: null });
        return { success: true, data: existing };
      }

      const response = await axios.get("/owner/subscriptions");
      const subscriptions = Array.isArray(response.data) ? response.data : [];
      const subscription = subscriptions.find((item) => item.id === id);

      set({
        subscriptions,
        loading: false,
        error: null,
      });

      if (!subscription) {
        return { success: false, message: "Subscription not found" };
      }
      return { success: true, data: subscription };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to fetch subscription";
      set({ error: errorMessage, loading: false });
      return { success: false, message: errorMessage };
    }
  },

  createSubscription: async (subscriptionData) => {
    set({ error: null, loading: true });
    try {
      const response = await axios.post("/owner/subscriptions", subscriptionData);
      await get().fetchSubscriptions();
      return {
        success: true,
        data: response.data,
        message:
          response.data?.message || "Subscription created successfully",
      };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to create subscription";
      set({ error: errorMessage, loading: false });
      return { success: false, message: errorMessage };
    }
  },

  updateSubscription: async (id, subscriptionData) => {
    set({ error: null, loading: true });
    try {
      const response = await axios.patch(
        `/owner/subscriptions/${id}`,
        subscriptionData
      );
      const updatedSubscription = response.data;

      set((state) => ({
        subscriptions: state.subscriptions.map((subscription) =>
          subscription.id === id ? updatedSubscription : subscription
        ),
        loading: false,
        error: null,
      }));

      return { success: true, data: updatedSubscription };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to update subscription";
      set({ error: errorMessage, loading: false });
      return { success: false, message: errorMessage };
    }
  },

  deleteSubscription: async (id) => {
    set({ error: null, loading: true });
    try {
      await axios.delete(`/owner/subscriptions/${id}`);
      set((state) => ({
        subscriptions: state.subscriptions.filter(
          (subscription) => subscription.id !== id
        ),
        loading: false,
        error: null,
      }));
      return { success: true };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to delete subscription";
      set({ error: errorMessage, loading: false });
      return { success: false, message: errorMessage };
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));

export default useSubscriptionStore;
