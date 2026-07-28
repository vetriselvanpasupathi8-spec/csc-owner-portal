"use client";

import { useState } from "react";
import useOrganizationStore from "@/store/organization";
import { ORGANIZATION_TYPES, normalizeOrganizationType } from "@/utils/organizationTypes";

export default function BasicOrganizationForm({ onCancel, title = "New organization", modal = false }) {
  const { createOrganization, fetchOrganizations, loading } = useOrganizationStore();
  const [errorMsg, setErrorMsg] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    subdomain: "",
    type: "CORPORATE",
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    try {
      const slug = formData.subdomain.trim().toLowerCase() || formData.name.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
      const payload = {
        name: formData.name.trim(),
        subdomain: formData.subdomain.trim().toLowerCase(),
        type: normalizeOrganizationType(formData.type),
        status: true,
        superAdminEmail: `admin@${slug || "org"}.csc.app`,
        superAdminPassword: "Welcome@123!",
      };

      const result = await createOrganization(payload);

      // Fetch latest state immediately after store update
      if (fetchOrganizations) {
        await fetchOrganizations();
      }

      // Close modal/redirect regardless of whether result wrapped in { success: true } or returned direct object
      if (result !== false) {
        onCancel();
      }
    } catch (err) {
      console.error("Failed to create organization:", err);
      setErrorMsg(err?.message || "An error occurred while creating the organization.");
    }
  };

  return (
    <div className={modal ? "w-full" : "max-w-md mx-auto py-6"}>
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
          </div>
          <div>
            <button
              type="button"
              onClick={onCancel}
              aria-label="Close"
              className="text-gray-400 hover:text-gray-600"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="mt-4 rounded-md bg-rose-50 p-3 text-xs text-rose-700 border border-rose-200">
            {errorMsg}
          </div>
        )}

        <form id="org-form" onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Organization name
            </label>
            <input
              type="text"
              name="name"
              id="name"
              required
              placeholder="Acme Sports Club"
              value={formData.name}
              onChange={handleChange}
              className="block w-full rounded-md border border-gray-200 py-2 px-3 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="subdomain" className="block text-sm font-medium text-gray-700 mb-2">
              Subdomain
            </label>
            <input
              type="text"
              name="subdomain"
              id="subdomain"
              required
              placeholder="acme"
              value={formData.subdomain}
              onChange={handleChange}
              className="block w-full rounded-md border border-gray-200 py-2 px-3 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-2">
              Organization type
            </label>
            <select
              id="type"
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="block w-full rounded-md border border-gray-200 py-2 px-3 text-gray-900 focus:ring-2 focus:ring-blue-500"
            >
              {ORGANIZATION_TYPES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Creating..." : "Create organization"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}