import { create } from "zustand";
import axios from "../utils/axios";
import { normalizeOrganizationType } from "@/utils/organizationTypes";

const normalizeOrganization = (organization) => ({
  ...organization,
  status:
    organization.status === true ||
    organization.status === "true" ||
    organization.status === "ACTIVE" ||
    organization.status === "active" ||
    organization.status === "Active",
});

const normalizeOrganizations = (organizations) =>
  Array.isArray(organizations)
    ? organizations.map(normalizeOrganization)
    : organizations;

const normalizeOrganizationPayload = (organizationData = {}) => {
  const name = organizationData.name?.trim() || "";
  const subdomain = organizationData.subdomain?.toLowerCase().trim() || "";
  const generatedSlug = (subdomain || name || "org")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  const normalizedType = normalizeOrganizationType(organizationData.type);
  const normalizedStatus =
    organizationData.status === true ||
    organizationData.status === "true" ||
    organizationData.status === "ACTIVE" ||
    organizationData.status === "active" ||
    organizationData.status === "Active";

  return {
    name,
    subdomain,
    type: normalizedType,
    status: normalizedStatus,
    superAdminEmail:
      organizationData.superAdminEmail || `admin@${generatedSlug || "org"}.csc.app`,
    superAdminPassword: organizationData.superAdminPassword || "Welcome@123!",
    uniqueId: organizationData.uniqueId,
  };
};

const useOrganizationStore = create((set, get) => ({
  organizations: [],
  loading: false,
  error: null,

  fetchOrganizations: async () => {
    set({ error: null, loading: true });
    try {
      const response = await axios.get("/owner/org");

      set({
        organizations: normalizeOrganizations(response.data),
        loading: false,
        error: null,
      });
      return { success: true, data: response.data };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to fetch organizations";
      set({
        error: errorMessage,
        loading: false,
        organizations: [],
      });
      return { success: false, message: errorMessage };
    }
  },

  getOrganizationById: async (id) => {
    set({ error: null, loading: true });
    try {
      const response = await axios.get(`/owner/org/${id}`);
      const organization = normalizeOrganization(response.data);
      // Merge/insert into list to keep store in sync
      set((state) => {
        const exists = state.organizations.some(
          (o) => o.id === organization.id
        );
        return {
          organizations: exists
            ? state.organizations.map((o) =>
                o.id === organization.id ? organization : o
              )
            : [...state.organizations, organization],
          loading: false,
          error: null,
        };
      });
      return { success: true, data: organization };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to fetch organization";
      set({ error: errorMessage, loading: false });
      return { success: false, message: errorMessage };
    }
  },

  createOrganization: async (organizationData) => {
    set({ error: null, loading: true });
    try {
      const payload = normalizeOrganizationPayload(organizationData);
      console.log("[store] createOrganization payload:", payload);

      const response = await axios.post("/owner/org", payload);
      console.log("[store] createOrganization response:", response && response.data);

      set((state) => ({
        organizations: [
          ...state.organizations,
          normalizeOrganization(response.data),
        ],
        loading: false,
        error: null,
      }));
      return { success: true, data: response.data };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to create organization";
      set({ error: errorMessage, loading: false });
      return { success: false, message: errorMessage };
    }
  },

  // Alias support if components call addOrganization instead of createOrganization
  addOrganization: async (organizationData) => {
    const store = useOrganizationStore.getState();
    return await store.createOrganization(organizationData);
  },

  updateOrganization: async (id, organizationData) => {
    set({ error: null, loading: true });
    try {
      const payload = {
        id: String(id),
        ...organizationData,
        type: normalizeOrganizationType(organizationData.type),
      };

      console.log("PATCH Payload:", payload);

      const response = await axios.patch(`/owner/org/${id}`, payload);
      const updatedOrganization = normalizeOrganization(response.data);

      set((state) => ({
        organizations: state.organizations.map((org) =>
          org.id === id ? updatedOrganization : org
        ),
        loading: false,
        error: null,
      }));

      // Refresh the full organization list after update to avoid stale UI state.
      const fetchResult = await useOrganizationStore.getState().fetchOrganizations();
      if (fetchResult.success) {
        return { success: true, data: updatedOrganization };
      }

      return { success: true, data: updatedOrganization };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to update organization";
      set({ error: errorMessage, loading: false });
      return { success: false, message: errorMessage };
    }
  },

  updateOrganizationConfig: async (id, config) => {
    set({ error: null, loading: true });
    try {
      const response = await axios.patch(`/owner/org/${id}/config`, { config });
      set((state) => ({
        organizations: state.organizations.map((org) =>
          org.id === id ? { ...org, config: response.data } : org
        ),
        loading: false,
        error: null,
      }));
      return { success: true, data: response.data };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to update configuration";
      set({ error: errorMessage, loading: false });
      return { success: false, message: errorMessage };
    }
  },

  deleteOrganization: async (id) => {
    set({ error: null, loading: true });
    try {
      await axios.delete(`/owner/org/${id}`);

      set((state) => ({
        organizations: state.organizations.filter((org) => org.id !== id),
        loading: false,
        error: null,
      }));
      return { success: true };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || "Failed to delete organization";
      set({ error: errorMessage, loading: false });
      return { success: false, message: errorMessage };
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));

export default useOrganizationStore;