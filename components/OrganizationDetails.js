"use client";

import React, { useState, useEffect } from "react";
import { ORGANIZATION_TYPES, getOrganizationTypeLabel, normalizeOrganizationType } from "@/utils/organizationTypes";

// Helper functions defined directly inside the file
const generateSuperAdminEmail = (name, subdomain) => {
  const slug = (subdomain || name || "org")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  return `admin@${slug}.csc.app`;
};

// Generates professional sequential IDs like ORG-1001, ORG-1002, etc.
const generateUniqueOrgId = (id) => {
  // 1. If backend database numeric ID exists (e.g. id = 2) -> returns "ORG-1002"
  if (id !== undefined && id !== null && !isNaN(id)) {
    return `ORG-${1000 + Number(id)}`;
  }

  // 2. If id is already a string containing digits (e.g. "2" or "1002")
  if (id && typeof id === "string") {
    const num = id.replace(/\D/g, ""); // extract numbers
    if (num) {
      return `ORG-${Number(num) < 1000 ? 1000 + Number(num) : num}`;
    }
  }

  // 3. Fallback for new/unsaved orgs
  return "ORG-1001";
};

export default function OrganizationDetails({ organizationData, onSave, onBack }) {
  const getInitialState = (data) => {
    const rawStatus = data?.status;
    const isStatusActive =
      rawStatus === true ||
      rawStatus === "true" ||
      rawStatus === "ACTIVE" ||
      rawStatus === "active" ||
      rawStatus === "Active";

    const name = data?.name || "";
    const subdomain = data?.subdomain || "";

    return {
      name,
      subdomain,
      type: normalizeOrganizationType(data?.type),
      status: isStatusActive,

      // Dynamic generated email fallback
      superAdminEmail:
        data?.superAdminEmail ||
        data?.adminEmail ||
        data?.config?.adminEmail ||
        generateSuperAdminEmail(name, subdomain),

      // Dynamic generated unique ID formatted as ORG-100X
      uniqueId:
        data?.uniqueId && data.uniqueId.startsWith("ORG-")
          ? data.uniqueId
          : generateUniqueOrgId(data?.id),
    };
  };

  const [formData, setFormData] = useState(() => getInitialState(organizationData));
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (organizationData) {
      setFormData(getInitialState(organizationData));
      setHasChanges(false);
    }
  }, [organizationData]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: field === "type" ? normalizeOrganizationType(value) : value,
    }));
    setHasChanges(true);
  };

  const handleSubdomainChange = (newSubdomain) => {
    setFormData((prev) => ({
      ...prev,
      subdomain: newSubdomain,
      superAdminEmail: generateSuperAdminEmail(prev.name, newSubdomain),
    }));
    setHasChanges(true);
  };

  const handleToggleStatus = () => {
    setFormData((prev) => ({ ...prev, status: !prev.status }));
    setHasChanges(true);
  };

  const handleDiscard = () => {
    setFormData(getInitialState(organizationData));
    setHasChanges(false);
  };

  const handleSave = async () => {
    const updatedOrganization = {
      ...organizationData,
      ...formData,
      type: normalizeOrganizationType(formData.type),
    };

    if (onSave) {
      await onSave(updatedOrganization);
    }
    setHasChanges(false);
  };

  const subdomainDisplay = formData.subdomain
    ? `${formData.subdomain.toLowerCase()}.csc.app`
    : "";

  return (
    <div className="w-full space-y-4 p-6 bg-[#f1f5f9] min-h-screen">
      {/* Navigation Breadcrumb */}
      <div>
        <nav className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
          <button type="button" onClick={onBack} className="text-blue-600 hover:underline">
            Organizations
          </button>
          <span className="text-slate-400">/</span>
          <button type="button" onClick={onBack} className="text-slate-500 hover:text-slate-800">
            {formData.name || "Organization"}
          </button>
          <span className="text-slate-400">/</span>
          <span className="font-bold text-slate-900">Details</span>
        </nav>
      </div>

      {/* Top Banner Card */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="h-11 w-11 rounded-lg bg-[#3b66f5] flex items-center justify-center text-white text-lg font-bold shrink-0">
            {formData.name?.[0]?.toUpperCase() || "O"}
          </div>

          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">
                {formData.name}
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  formData.status
                    ? "bg-emerald-50 text-emerald-600 border border-emerald-200/60"
                    : "bg-slate-100 text-slate-500 border border-slate-200"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    formData.status ? "bg-emerald-500" : "bg-slate-400"
                  }`}
                />
                {formData.status ? "Active" : "Inactive"}
              </span>
            </div>

            <p className="text-xs text-slate-400 mt-0.5">
              {subdomainDisplay} · {getOrganizationTypeLabel(formData.type)} · Details
            </p>
          </div>
        </div>
      </div>

      {/* Main Form Fields */}
      <div className="max-w-3xl space-y-4">
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <h2 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Organization Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Organization Name <span className="text-amber-600">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Subdomain <span className="text-amber-600">*</span>
              </label>
              <input
                type="text"
                value={formData.subdomain}
                onChange={(e) => handleSubdomainChange(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:border-blue-500"
              />
              <p className="text-[11px] text-slate-400 mt-1 pl-0.5">
                {subdomainDisplay}
              </p>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Organization Type
              </label>
              <select
                value={formData.type}
                onChange={(e) => handleChange("type", normalizeOrganizationType(e.target.value))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-800 bg-white focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                {ORGANIZATION_TYPES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Status
              </label>
              <div className="w-full rounded-lg border border-slate-200 px-3 py-1.5 flex items-center justify-between bg-white h-[38px]">
                <span className={`text-xs font-semibold ${formData.status ? "text-emerald-600" : "text-slate-500"}`}>
                  {formData.status ? "Active" : "Inactive"}
                </span>

                <button
                  type="button"
                  onClick={handleToggleStatus}
                  className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    formData.status ? "bg-blue-600" : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      formData.status ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Administration Section */}
        <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <h2 className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
            Administration
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Super Admin Email <span className="text-amber-600">*</span>
              </label>
              <input
                type="email"
                value={formData.superAdminEmail}
                onChange={(e) => handleChange("superAdminEmail", e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Unique ID
              </label>
              <input
                type="text"
                value={formData.uniqueId}
                readOnly
                className="w-full rounded-lg border border-slate-200/60 bg-[#ebf1f9] px-3 py-2 text-xs font-medium text-slate-600 focus:outline-none cursor-not-allowed uppercase"
              />
            </div>
          </div>
        </div>

        {/* Save Bar */}
        {hasChanges && (
          <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-xs flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-600 text-xs pl-1">
              <span className="flex h-4 w-4 items-center justify-center rounded-full border border-slate-400 text-[10px] text-slate-500 font-serif">
                i
              </span>
              <span>Unsaved changes</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDiscard}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-xs"
              >
                Save changes
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}