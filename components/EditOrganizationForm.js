"use client";

import { useState } from "react";
import useOrganizationStore from "@/store/organization";
import { ORGANIZATION_TYPES, getOrganizationTypeLabel, normalizeOrganizationType } from "@/utils/organizationTypes";

const normalizeStatus = (status) =>
  status === true ||
  status === "true" ||
  status === "ACTIVE" ||
  status === "active" ||
  status === "Active";

export default function EditOrganizationForm({ organizationData, onCancel, onSave }) {
  const { updateOrganization, loading } = useOrganizationStore();

  const [formData, setFormData] = useState({
    name: organizationData.name || "",
    subdomain: organizationData.subdomain || "",
    uniqueId: organizationData.uniqueId || "",
    superAdminEmail: organizationData.superAdminEmail || "",
    expiresOn: organizationData.expiresOn
      ? new Date(organizationData.expiresOn).toISOString().split("T")[0]
      : "",
    type: normalizeOrganizationType(organizationData.type),
    status: normalizeStatus(organizationData.status),
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "type"
          ? normalizeOrganizationType(value)
          : type === "checkbox"
          ? checked
          : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      name: formData.name,
      subdomain: formData.subdomain,
      uniqueId: formData.uniqueId,
      expiresOn: formData.expiresOn
        ? new Date(formData.expiresOn).toISOString()
        : null,
      type: normalizeOrganizationType(formData.type),
      status: formData.status,
    };

    const result = await updateOrganization(organizationData.id, payload);
    if (result?.success) {
      onSave?.(result.data);
    } else {
      setErrorMsg(result?.message || "Failed to save organization details.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-4 sm:px-6 lg:px-8 py-8">
      <div className="mx-auto max-w-5xl">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <div className="grid h-16 w-16 place-items-center rounded-[1.5rem] bg-slate-950 text-2xl font-semibold text-white shadow-sm">
                {organizationData.name?.[0]?.toUpperCase() || "O"}
              </div>
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
                  {organizationData.name}
                </h1>
                <p className="mt-1 text-sm uppercase tracking-[0.24em] text-slate-500">
                  {organizationData.subdomain}.csc.app • {getOrganizationTypeLabel(organizationData.type)} • Details
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`inline-flex items-center rounded-full px-3 py-1.5 text-sm font-semibold ${formData.status ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>
                {formData.status ? "Active" : "Inactive"}
              </span>
            </div>
          </div>
        </div>

        <form id="org-form" onSubmit={handleSubmit} className="space-y-6 mt-8">
          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="block text-xs font-semibold uppercase tracking-[0.24em] text-slate-500 mb-2">
                  Organization Name *
                </label>
                <input
                  type="text"
                  name="name"
                  id="name"
                  required
                  placeholder="Enter organization name"
                  value={formData.name}
                  onChange={handleChange}
                  className="block w-full rounded-[1.5rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label htmlFor="subdomain" className="block text-xs font-semibold uppercase tracking-[0.24em] text-slate-500 mb-2">
                  Subdomain *
                </label>
                <input
                  type="text"
                  name="subdomain"
                  id="subdomain"
                  required
                  placeholder="Enter subdomain"
                  value={formData.subdomain}
                  onChange={handleChange}
                  className="block w-full rounded-[1.5rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
                <p className="mt-2 text-xs text-slate-400">{formData.subdomain}.csc.app</p>
              </div>

              <div>
                <label htmlFor="type" className="block text-xs font-semibold uppercase tracking-[0.24em] text-slate-500 mb-2">
                  Organization Type
                </label>
                <select
                  id="type"
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="block w-full rounded-[1.5rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                >
                  {ORGANIZATION_TYPES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="status" className="block text-xs font-semibold uppercase tracking-[0.24em] text-slate-500 mb-2">
                  Status
                </label>
                <div className="flex items-center justify-between rounded-[1.5rem] border border-slate-200 bg-white px-4 py-3 shadow-sm">
                  <span className={`text-sm font-semibold ${formData.status ? "text-emerald-700" : "text-slate-500"}`}>
                    {formData.status ? "Active" : "Inactive"}
                  </span>
                  <button
                    type="button"
                    aria-pressed={formData.status}
                    onClick={() => setFormData((prev) => ({ ...prev, status: !prev.status }))}
                    className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors duration-200 ease-in-out ${formData.status ? "bg-emerald-500" : "bg-slate-300"}`}
                  >
                    <span className={`absolute left-1 h-6 w-6 rounded-full bg-white shadow transition duration-200 ease-in-out ${formData.status ? "translate-x-6" : "translate-x-0"}`} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="superAdminEmail" className="block text-xs font-semibold uppercase tracking-[0.24em] text-slate-500 mb-2">
                  Super Admin Email *
                </label>
                <input
                  type="email"
                  name="superAdminEmail"
                  id="superAdminEmail"
                  placeholder="Enter super admin email"
                  value={formData.superAdminEmail || ""}
                  onChange={handleChange}
                  className="block w-full rounded-[1.5rem] border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <div>
                <label htmlFor="uniqueId" className="block text-xs font-semibold uppercase tracking-[0.24em] text-slate-500 mb-2">
                  Unique ID
                </label>
                <input
                  type="text"
                  name="uniqueId"
                  id="uniqueId"
                  value={formData.uniqueId}
                  onChange={handleChange}
                  className="block w-full rounded-[1.5rem] border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-500 shadow-sm focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="rounded-[32px] border border-slate-200 bg-white p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500">i</span>
              <span>Unsaved changes</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
              >
                Discard
              </button>
              <button
                type="submit"
                form="org-form"
                disabled={loading}
                className="rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Saving..." : "Save changes"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
