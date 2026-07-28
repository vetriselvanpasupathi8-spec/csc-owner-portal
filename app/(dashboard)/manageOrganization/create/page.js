"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import useOrganizationStore from "@/store/organization";

// Dynamic auto-generators for hidden required fields
const generateSuperAdminEmail = (name, subdomain) => {
  const slug = (subdomain || name || "org")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  return `admin@${slug || "org"}.csc.app`;
};

export default function CreateOrganizationModalPage() {
  const router = useRouter();

  // Access Zustand store methods dynamically
  const store = useOrganizationStore();
  const organizations = store.organizations || [];
  const createFn =
    store.createOrganization || store.addOrganization || store.updateOrganization;
  const fetchOrganizations = store.fetchOrganizations;

  const [formData, setFormData] = useState({
    name: "",
    subdomain: "",
  });

  const [saving, setSaving] = useState(false);

  const handleClose = () => {
    router.push("/manageOrganization");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;

    if (!formData.name.trim() || !formData.subdomain.trim()) {
      alert("Please fill in both the Organization Name and Subdomain.");
      return;
    }

    setSaving(true);

    try {
      const generatedEmail = generateSuperAdminEmail(
        formData.name,
        formData.subdomain
      );

      const payload = {
        name: formData.name.trim(),
        subdomain: formData.subdomain.toLowerCase().trim(),
        type: "CORPORATE",
        status: true,
        active: true,
        superAdminEmail: generatedEmail,
        superAdminPassword: "Welcome@123!",
        expiresOn: null,
      };

      if (typeof createFn === "function") {
        await createFn(payload);
      }

      if (typeof fetchOrganizations === "function") {
        await fetchOrganizations();
      }

      handleClose();
      router.refresh();
    } catch (err) {
      console.error("Failed to create organization:", err);
      alert("Error creating organization. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4">
          <h2 className="text-xl font-bold text-[#0f172a] tracking-tight">
            New organization
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-5 pt-1">
          <div>
            <label className="block text-sm font-semibold text-[#1e293b] mb-2">
              Organization name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Acme Sports Club"
              required
              className="w-full rounded-xl border border-blue-200/80 px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/10 transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#1e293b] mb-2">
              Subdomain
            </label>
            <input
              type="text"
              name="subdomain"
              value={formData.subdomain}
              onChange={handleChange}
              placeholder="acme"
              required
              className="w-full rounded-xl border border-blue-200/80 px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/10 transition-all"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#2563eb] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 active:bg-blue-800 transition-colors shadow-xs disabled:opacity-50"
            >
              {saving ? "Creating..." : "Create organization"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}