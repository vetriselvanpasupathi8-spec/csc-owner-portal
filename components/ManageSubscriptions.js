"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search, Trash2 } from "lucide-react";
import useSubscriptionStore from "@/store/subscription";
import ConfirmationDialog from "@/components/Comfirmation";
import EditSubscriptionForm from "./EditSubscriptionForm"; // Import the modal component

const formatModeLabel = (mode) => {
  if (mode === "NO_LIMIT") return "No limit";
  if (mode === "LIMIT_STRICT") return "Limit";
  if (mode === "LIMIT_WITH_GRACE") return "Limit + Grace";
  return "—";
};

const formatLimitUsage = (subscription) => {
  const count = subscription.subscriptionCount ?? 0;
  if (subscription.mode === "NO_LIMIT") return "Unlimited";
  const limit = subscription.subscriptionLimit ?? "—";
  return `${count}/${limit}`;
};

const getLimitStatusMessage = (subscription) => {
  const { mode, subscriptionCount, subscriptionLimit, graceDays, maxReachedAt } =
    subscription;

  if (mode === "NO_LIMIT") return null;

  const count = Number(subscriptionCount ?? 0);
  const limit = Number(subscriptionLimit ?? 0);
  const reached = limit > 0 && count >= limit;

  if (mode === "LIMIT_STRICT") {
    return reached ? "Limit reached" : null;
  }

  if (mode === "LIMIT_WITH_GRACE") {
    if (!reached) return null;

    if (!maxReachedAt) return "Grace period";

    const DAY_MS = 24 * 60 * 60 * 1000;
    const graceMs = Number(graceDays ?? 0) * DAY_MS;
    const graceEndsAt = new Date(maxReachedAt).getTime() + graceMs;
    const now = Date.now();

    if (now > graceEndsAt) return "Limit reached, grace over";

    const msLeft = graceEndsAt - now;
    const daysLeft = Math.floor(msLeft / DAY_MS);

    if (daysLeft <= 0) return "Grace period ends today";
    if (daysLeft === 1) return "Grace period - 1 day left";
    return `Grace period - ${daysLeft} days left`;
  }

  return null;
};

export default function ManageSubscriptions() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const {
    subscriptions,
    error,
    fetchSubscriptions,
    deleteSubscription,
    clearError,
  } = useSubscriptionStore();

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const handleCreateSubscription = () => {
    router.push("/manageSubscription/create");
  };

  const handleEditClick = (subscription) => {
    setSelectedSubscription(subscription);
    setIsEditOpen(true);
  };

  const handleEditClose = () => {
    setIsEditOpen(false);
    setSelectedSubscription(null);
    fetchSubscriptions(); // Refresh table view variables after saves
  };

  const handleDeleteClick = (subscription) => {
    setSelectedSubscription(subscription);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!selectedSubscription?.id) return;
    setIsDeleting(true);
    const result = await deleteSubscription(selectedSubscription.id);
    setIsDeleting(false);
    if (result.success) {
      setIsDeleteDialogOpen(false);
      setSelectedSubscription(null);
    }
  };

  const handleDeleteDialogClose = () => {
    if (isDeleting) return;
    setIsDeleteDialogOpen(false);
    setSelectedSubscription(null);
  };

  const filteredSubscriptions = subscriptions.filter((sub) =>
    (sub.organizationName || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full space-y-6">
      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={handleDeleteDialogClose}
        onConfirm={handleDeleteConfirm}
        title="Delete subscription"
        message="Are you sure you want to delete this subscription?"
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
        isLoading={isDeleting}
      />

      {/* RENDER EDIT MODAL OVERLAY */}
      {isEditOpen && selectedSubscription && (
        <EditSubscriptionForm 
          subscriptionData={selectedSubscription} 
          onCancel={handleEditClose} 
        />
      )}

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-600">
          <div className="flex items-center justify-between">
            <p>{error}</p>
            <button onClick={clearError} className="text-rose-400 hover:text-rose-600 font-bold text-sm">
              ×
            </button>
          </div>
        </div>
      )}

      {/* HEADER SECTION */}
      <div className="bg-[#eef6ff] rounded-2xl px-8 py-6 border border-slate-200/60 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-[28px] font-bold text-[#0F172A] tracking-tight">Subscriptions</h3>
            <p className="text-sm text-[#64748B] mt-0.5">Plans, limits and grace periods for each organization.</p>
          </div>
          <div className="flex-shrink-0 flex items-center gap-2">
            <button 
              onClick={handleCreateSubscription}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-br from-[#2563eb] to-[#4f46e5] px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(37,99,235,0.18)] transition hover:opacity-95"
            >
              <Plus size={16} />
              New subscription
            </button>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-start gap-4">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2 shadow-sm w-[320px]">
            <div className="text-slate-400"><Search size={16} /></div>
            <input
              type="text"
              placeholder="Search subscriptions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full border-0 bg-transparent text-[13px] text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-0 h-[40px]"
            />
          </div>
        </div>
      </div>

      {/* TABLE CONTAINER */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm p-2">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-200">
                <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-400">Organization</th>
                <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-400">Mode</th>
                <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-400">Limit / Usage</th>
                <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-400">Grace Days</th>
                <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-400">Expires On</th>
                <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-400">Status</th>
                <th className="px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm font-medium">
              {filteredSubscriptions.length === 0 && !error && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-sm text-slate-400 bg-slate-50/20">
                    No subscriptions found
                  </td>
                </tr>
              )}

              {filteredSubscriptions.map((subscription) => {
                const limitStatusMessage = getLimitStatusMessage(subscription);
                const isUnlimited = subscription.mode === "NO_LIMIT";
                
                return (
                  <tr 
                    key={subscription.id} 
                    onClick={() => handleEditClick(subscription)}
                    className="hover:bg-slate-50/60 cursor-pointer transition-colors group"
                  >
                    
                    <td className="px-6 py-4 text-slate-900 font-semibold group-hover:text-indigo-600 transition-colors">
                      {subscription.organizationName || "—"}
                    </td>
                    
                    <td className="px-6 py-4 text-slate-600">
                      {formatModeLabel(subscription.mode)}
                    </td>
                    
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className={`font-mono text-xs ${isUnlimited ? "text-indigo-600 font-semibold" : "text-slate-700"}`}>
                          {formatLimitUsage(subscription)}
                        </span>
                        {limitStatusMessage && (
                          <span className={`text-[11px] font-medium mt-0.5 ${
                            limitStatusMessage === "Limit reached, grace over" || limitStatusMessage === "Limit reached"
                              ? "text-rose-600" 
                              : "text-amber-600"
                          }`}>
                            {limitStatusMessage}
                          </span>
                        )}
                      </div>
                    </td>
                    
                    <td className="px-6 py-4 text-slate-500">
                      {subscription.mode === "LIMIT_WITH_GRACE" ? subscription.graceDays ?? "—" : "—"}
                    </td>
                    
                    <td className="px-6 py-4 text-slate-600 font-mono text-xs">
                      {subscription.subscriptionExpiresAt
                        ? new Date(subscription.subscriptionExpiresAt).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                          })
                        : "—"}
                    </td>
                    
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                        subscription.subscriptionEnabled
                          ? "bg-emerald-50 border-emerald-100 text-emerald-700"
                          : "bg-slate-100 border-slate-200 text-slate-600"
                      }`}>
                        {subscription.subscriptionEnabled ? "Enabled" : "Disabled"}
                      </span>
                    </td>
                    
                    <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end">
                        <button 
                          onClick={() => handleDeleteClick(subscription)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}