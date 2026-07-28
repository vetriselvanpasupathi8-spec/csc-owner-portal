"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Plus, MoreVertical, Search, SlidersHorizontal, Edit3, Trash2 } from "lucide-react";
import useOrganizationStore from "../store/organization";
import useSubscriptionStore from "../store/subscription";
import OrganizationDetails from "./OrganizationDetails";
import { getOrganizationTypeLabel } from "@/utils/organizationTypes";

const getAvatarColor = (name) => {
  const colors = [
    "bg-indigo-100 text-indigo-700",
    "bg-emerald-100 text-emerald-700",
    "bg-amber-100 text-amber-700",
    "bg-sky-100 text-sky-700",
    "bg-rose-100 text-rose-700",
    "bg-purple-100 text-purple-700",
  ];
  let hash = 0;
  for (let i = 0; i < (name?.length || 0); i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

export default function ManageOrganizations() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [activeMenuId, setActiveMenuId] = useState(null);
  const menuRef = useRef(null);

  const {
    organizations,
    loading: organizationsLoading,
    error,
    fetchOrganizations,
    updateOrganization,
    deleteOrganization,
    clearError,
  } = useOrganizationStore();

  const {
    subscriptions,
    loading: subscriptionsLoading,
    fetchSubscriptions,
  } = useSubscriptionStore();

  // Force fetch every single time this component mounts or gets focus
  useEffect(() => {
    fetchOrganizations();
    fetchSubscriptions();

    const handleFocus = () => {
      fetchOrganizations();
      fetchSubscriptions();
    };
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, [fetchOrganizations, fetchSubscriptions]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setActiveMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleCreateOrganization = () => {
    router.push("/manageOrganization/create");
  };

  const handleEditOrganization = (org, e) => {
    if (e) e.stopPropagation();
    setActiveMenuId(null);
    setSelectedOrg(org);
  };

  const handleDeleteOrganization = async (orgId, e) => {
    if (e) e.stopPropagation();
    setActiveMenuId(null);
    if (window.confirm("Are you sure you want to delete this organization?")) {
      try {
        if (typeof deleteOrganization === "function") {
          await deleteOrganization(orgId);
        }
        await fetchOrganizations();
      } catch (err) {
        console.error("Failed to delete organization:", err);
      }
    }
  };

  const handleConfiguration = (org, e) => {
    if (e) e.stopPropagation();
    setActiveMenuId(null);
    setSelectedOrg(org);
  };

  const normalizeStatus = (status) =>
    status === true ||
    status === "true" ||
    status === "ACTIVE" ||
    status === "active" ||
    status === "Active";

  const filteredOrganizations = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return organizations.filter((org) => {
      const isActive = normalizeStatus(org.status);
      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && isActive) ||
        (statusFilter === "INACTIVE" && !isActive);

      const matchesSearch =
        normalizedQuery === "" ||
        org.name?.toLowerCase().includes(normalizedQuery) ||
        org.subdomain?.toLowerCase().includes(normalizedQuery);

      return matchesStatus && matchesSearch;
    });
  }, [organizations, searchQuery, statusFilter]);

  const subscriptionByOrganizationId = useMemo(() => {
    return new Map(subscriptions.map((subscription) => [subscription.organizationId, subscription]));
  }, [subscriptions]);

  const counts = useMemo(() => {
    const active = organizations.filter((org) => normalizeStatus(org.status)).length;
    const inactive = organizations.filter((org) => !normalizeStatus(org.status)).length;

    return {
      active,
      inactive,
      all: organizations.length,
    };
  }, [organizations]);

  const isLoading = organizationsLoading || subscriptionsLoading;

  if (selectedOrg) {
    return (
      <OrganizationDetails
        organizationData={selectedOrg}
        onSave={async (updatedData) => {
          await updateOrganization(selectedOrg.id, updatedData);
          await fetchOrganizations();
          setSelectedOrg(null);
        }}
        onBack={() => setSelectedOrg(null)}
      />
    );
  }

  return (
    <div className="w-full space-y-6">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          <div className="flex items-center justify-between gap-3">
            <span>{error}</span>
            <button onClick={clearError} className="text-rose-500 hover:text-rose-700 font-semibold">
              ×
            </button>
          </div>
        </div>
      )}

      <div className="bg-[#eef6ff] rounded-2xl px-8 py-6 border border-slate-200/60 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-[28px] font-bold text-[#0F172A] tracking-tight">Organizations</h3>
            <p className="text-sm text-[#64748B] mt-0.5">Client organizations and their tenant configuration.</p>
          </div>
          <div className="flex-shrink-0 flex items-center gap-2">
            <button
              onClick={() => {
                fetchOrganizations();
                fetchSubscriptions();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
              title="Refresh list"
            >
              Refresh
            </button>
            <button
              onClick={handleCreateOrganization}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-[#2563eb] to-[#4f46e5] px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(37,99,235,0.18)] transition hover:opacity-95"
            >
              <Plus size={16} />
              New organization
            </button>
          </div>
        </div>

          <div className="mt-6 flex items-center justify-start gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2 shadow-sm w-[320px]">
                <Search size={16} className="text-slate-400" />
                <input
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 placeholder="Search by name or subdomain..."
                  className="w-full border-0 bg-transparent text-[13px] text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-0 h-[40px]"
               />
              </div>

              <div className="flex items-center gap-3">
                {[
                  { key: "ALL", label: `All ${counts.all}` },
                  { key: "ACTIVE", label: `Active ${counts.active}` },
                  { key: "INACTIVE", label: `Inactive ${counts.inactive}` },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setStatusFilter(tab.key)}
                    className={`rounded-lg px-3 py-2 text-[13px] font-semibold transition ${
                      statusFilter === tab.key
                        ? "bg-[#0b3b82] text-white shadow-md"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm p-2">
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-[14px] text-[#334155]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="px-6 py-3.5">Organization</th>
                <th className="px-6 py-3.5">Member Usage</th>
                <th className="px-6 py-3.5">Modules</th>
                <th className="px-6 py-3.5">Created</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center text-slate-400">Loading organizations...</td>
                </tr>
              ) : filteredOrganizations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center text-slate-400">No organizations match your filters.</td>
                </tr>
              ) : (
                filteredOrganizations.map((org) => {
                  const subscription = subscriptionByOrganizationId.get(org.id);
                  const usageLimit = subscription?.subscriptionLimit;
                  const usageCount = subscription?.subscriptionCount ?? 0;
                  const hasValidLimit = usageLimit != null && Number(usageLimit) > 0;
                  const usageLabel = subscription
                    ? !hasValidLimit
                      ? "Unlimited"
                      : `${usageCount} / ${usageLimit}`
                    : usageCount > 0
                    ? `${usageCount} / —`
                    : "—";

                  const moduleFlags = org?.config?.featureFlags?.modules || {};
                  const enabledModuleCount = Object.values(moduleFlags).filter(Boolean).length;
                  const totalModuleCount = Object.keys(moduleFlags).length || 15;

                  const isActive = normalizeStatus(org.status);
                  const avatarStyle = getAvatarColor(org.name);
                  const percentage = hasValidLimit ? Math.min(100, (usageCount / Number(usageLimit)) * 100) : 0;
                  const isMenuOpen = activeMenuId === org.id;

                  // choose fill color to match reference image
                  let fillColor = '#2563eb';
                  if (usageLabel === 'Unlimited') fillColor = '#16a34a';
                  else if (percentage >= 100) fillColor = '#b45309';
                  else if (percentage > 80) fillColor = '#b45309';
                  else if (percentage > 40) fillColor = '#b5651d';
                  else fillColor = '#2563eb';

                  return (
                    <tr key={org.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-6 py-4" onClick={(e) => handleEditOrganization(org, e)}>
                        <div className="flex items-center gap-3">
                          <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl font-bold text-sm ${avatarStyle}`}>{org.name ? org.name.charAt(0).toUpperCase() : "O"}</div>
                          <div>
                            <div className="text-[14px] font-semibold text-[#0F172A]">{org.name || "—"}</div>
                            <div className="text-xs text-slate-500 mt-0.5">{org.subdomain ? `${org.subdomain}.csc.app` : "—"} · {getOrganizationTypeLabel(org.type)}</div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 align-middle" onClick={(e) => handleEditOrganization(org, e)}>
                        <div className="text-[13px] font-semibold text-[#0F172A] mb-1.5">{usageLabel}</div>
                        <div className="w-44 h-2 overflow-hidden rounded-full bg-slate-100">
                          {(!hasValidLimit && usageCount === 0) ? (
                            <div className="h-full rounded-full bg-transparent" />
                          ) : !hasValidLimit ? (
                            <div className="h-full rounded-full bg-emerald-500 w-full" />
                          ) : (
                            <div className="h-full rounded-full" style={{ width: `${percentage}%`, backgroundColor: fillColor }} />
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4 align-middle text-[13px] font-medium text-slate-700" onClick={(e) => handleEditOrganization(org, e)}>
                        {enabledModuleCount} / {totalModuleCount} modules
                      </td>

                      <td className="px-6 py-4 align-middle text-[13px] text-slate-500" onClick={(e) => handleEditOrganization(org, e)}>
                        {org.createdAt
                          ? new Date(org.createdAt).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "2-digit",
                            })
                          : "—"}
                      </td>

                      <td className="px-6 py-4 align-middle">
                        <button
                          type="button"
                          onClick={async (e) => {
                            e.stopPropagation();
                            try {
                              const payload = {
                                name: org.name,
                                subdomain: org.subdomain,
                                uniqueId: org.uniqueId,
                                expiresOn: org.expiresOn ? new Date(org.expiresOn).toISOString() : null,
                                type: org.type || "CORPORATE",
                                status: !isActive,
                              };
                              await updateOrganization(org.id, payload);
                              await fetchOrganizations();
                            } catch (err) {
                              console.error(err);
                            }
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                          {isActive ? "Active" : "Inactive"}
                        </button>
                      </td>

                      <td className="px-6 py-4 text-right align-middle relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveMenuId(isMenuOpen ? null : org.id);
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                          title="Actions"
                        >
                          <MoreVertical size={16} />
                        </button>

                        {isMenuOpen && (
                          <div
                            ref={menuRef}
                            className="absolute right-12 top-12 z-50 w-48 rounded-xl border border-slate-200 bg-white shadow-lg py-1 text-left text-sm"
                          >
                            <button
                              onClick={(e) => handleConfiguration(org, e)}
                              className="flex w-full items-center gap-3 px-4 py-2.5 text-slate-700 hover:bg-slate-50 transition"
                            >
                              <SlidersHorizontal size={16} className="text-slate-500" />
                              <span>Configuration</span>
                            </button>
                            <button
                              onClick={(e) => handleEditOrganization(org, e)}
                              className="flex w-full items-center gap-3 px-4 py-2.5 text-slate-700 hover:bg-slate-50 transition border-t border-slate-100"
                            >
                              <Edit3 size={16} className="text-slate-500" />
                              <span>Edit organization</span>
                            </button>
                            <button
                              onClick={(e) => handleDeleteOrganization(org.id, e)}
                              className="flex w-full items-center gap-3 px-4 py-2.5 text-[#b45309] hover:bg-amber-50/50 transition border-t border-slate-100"
                            >
                              <Trash2 size={16} className="text-[#b45309]" />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}