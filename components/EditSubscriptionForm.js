"use client";

import { useContext, useState } from "react";
import useSubscriptionStore from "@/store/subscription";
import { ToastContext } from "@/components/ToastProvider";

const SUBSCRIPTION_MODES = {
  NO_LIMIT: "NO_LIMIT",
  LIMIT_STRICT: "LIMIT_STRICT",
  LIMIT_WITH_GRACE: "LIMIT_WITH_GRACE",
};

const resolveModeFromSubscription = (subscriptionData) => {
  if (subscriptionData.mode) return subscriptionData.mode;

  const limit = Number(subscriptionData.subscriptionLimit);
  const grace = Number(subscriptionData.graceDays);
  if (!limit || limit <= 0) return SUBSCRIPTION_MODES.NO_LIMIT;
  if (grace > 0) return SUBSCRIPTION_MODES.LIMIT_WITH_GRACE;
  return SUBSCRIPTION_MODES.LIMIT_STRICT;
};

export default function EditSubscriptionForm({ subscriptionData, onCancel }) {
  const { updateSubscription, loading } = useSubscriptionStore();
  const showToast = useContext(ToastContext);

  const [formData, setFormData] = useState({
    mode: resolveModeFromSubscription(subscriptionData),
    subscriptionEnabled: subscriptionData.subscriptionEnabled ?? false,
    subscriptionExpiresAt: subscriptionData.subscriptionExpiresAt
      ? new Date(subscriptionData.subscriptionExpiresAt).toISOString().split("T")[0]
      : "",
    subscriptionLimit: subscriptionData.subscriptionLimit ?? "",
    graceDays: subscriptionData.graceDays ?? "",
  });

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const isNoLimit = formData.mode === SUBSCRIPTION_MODES.NO_LIMIT;
  const isWithGrace = formData.mode === SUBSCRIPTION_MODES.LIMIT_WITH_GRACE;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const commonPayload = {
      mode: formData.mode,
      subscriptionEnabled: Boolean(formData.subscriptionEnabled),
      subscriptionExpiresAt: formData.subscriptionExpiresAt || null,
    };

    const parsedLimit = Number(formData.subscriptionLimit);
    const parsedGraceDays = Number(formData.graceDays);

    if (!isNoLimit && (!formData.subscriptionLimit || parsedLimit <= 0)) {
      showToast("Error", "Subscription limit must be greater than 0", true);
      return;
    }

    if (isWithGrace && (!formData.graceDays || parsedGraceDays <= 0)) {
      showToast("Error", "Grace days must be greater than 0", true);
      return;
    }

    const payload = { ...commonPayload };
    if (!isNoLimit) {
      payload.subscriptionLimit = parsedLimit;
    }
    if (isWithGrace) {
      payload.graceDays = parsedGraceDays;
    }

    const result = await updateSubscription(subscriptionData.id, payload);
    if (result.success) {
      showToast("Success", result.message || "Subscription updated successfully");
      onCancel();
    } else {
      showToast("Error", result.message || "Failed to update subscription", true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-fade-in">
      {/* Modal Card Box */}
      <div className="w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-black/5 transition-all">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Edit subscription — {subscriptionData.organizationName || "Corporate Sports Club"}
          </h2>
          <button 
            type="button" 
            onClick={onCancel} 
            className="rounded-lg p-1 text-gray-400 hover:bg-gray-50 hover:text-gray-500 transition-colors"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          
          {/* Mode Dropdown */}
          <div>
            <label htmlFor="mode" className="block text-sm font-medium text-gray-700 mb-1.5">
              Mode
            </label>
            <div className="relative">
              <select
                name="mode"
                id="mode"
                required
                value={formData.mode}
                onChange={(e) => handleFieldChange("mode", e.target.value)}
                className="block w-full appearance-none rounded-lg border border-gray-200 bg-white py-2.5 pl-3 pr-10 text-sm text-gray-900 shadow-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              >
                <option value={SUBSCRIPTION_MODES.NO_LIMIT}>No Limit</option>
                <option value={SUBSCRIPTION_MODES.LIMIT_STRICT}>Limit Strict</option>
                <option value={SUBSCRIPTION_MODES.LIMIT_WITH_GRACE}>Limit + Grace</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>

          {/* Dynamic Configuration Fields (Limit & Grace inline) */}
          {!isNoLimit && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="subscriptionLimit" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Limit
                </label>
                <input
                  type="number"
                  min="1"
                  name="subscriptionLimit"
                  id="subscriptionLimit"
                  required={!isNoLimit}
                  value={formData.subscriptionLimit}
                  onChange={(e) => handleFieldChange("subscriptionLimit", e.target.value)}
                  className="block w-full rounded-lg border border-gray-200 bg-white py-2 px-3 text-sm text-gray-900 shadow-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {isWithGrace ? (
                <div>
                  <label htmlFor="graceDays" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Grace days
                  </label>
                  <input
                    type="number"
                    min="1"
                    name="graceDays"
                    id="graceDays"
                    required={isWithGrace}
                    value={formData.graceDays}
                    onChange={(e) => handleFieldChange("graceDays", e.target.value)}
                    className="block w-full rounded-lg border border-gray-200 bg-white py-2 px-3 text-sm text-gray-900 shadow-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              ) : (
                <div>
                  <label htmlFor="subscriptionExpiresAt" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Expires on
                  </label>
                  <input
                    type="date"
                    name="subscriptionExpiresAt"
                    id="subscriptionExpiresAt"
                    required
                    value={formData.subscriptionExpiresAt}
                    onChange={(e) => handleFieldChange("subscriptionExpiresAt", e.target.value)}
                    className="block w-full rounded-lg border border-gray-200 bg-white py-2 px-3 text-sm text-gray-900 shadow-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              )}
            </div>
          )}

          {/* Fallback Schedule field if Mode is with Grace or No Limit */}
          {(!isNoLimit && isWithGrace) || isNoLimit ? (
            <div>
              <label htmlFor="subscriptionExpiresAt" className="block text-sm font-medium text-gray-700 mb-1.5">
                Expires on
              </label>
              <input
                type="date"
                name="subscriptionExpiresAt"
                id="subscriptionExpiresAt"
                required
                value={formData.subscriptionExpiresAt}
                onChange={(e) => handleFieldChange("subscriptionExpiresAt", e.target.value)}
                className="block w-full rounded-lg border border-gray-200 bg-white py-2 px-3 text-sm text-gray-900 shadow-sm outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          ) : null}

          {/* Toggle Block */}
          <div className="flex items-center justify-between pt-2">
            <span className="text-sm font-medium text-gray-700">Subscription enabled</span>
            <button
              type="button"
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                formData.subscriptionEnabled ? "bg-blue-600" : "bg-gray-200"
              }`}
              onClick={() => handleFieldChange("subscriptionEnabled", !formData.subscriptionEnabled)}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  formData.subscriptionEnabled ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {/* Action Footer Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 mt-5">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}