"use client";

import { useContext, useEffect, useState } from "react";
import useOrganizationStore from "@/store/organization";
import useSubscriptionStore from "@/store/subscription";
import { ToastContext } from "@/components/ToastProvider";

const SUBSCRIPTION_MODES = {
  NO_LIMIT: "NO_LIMIT",
  LIMIT_STRICT: "LIMIT_STRICT",
  LIMIT_WITH_GRACE: "LIMIT_WITH_GRACE",
};

const modeDescriptions = {
  [SUBSCRIPTION_MODES.NO_LIMIT]:
    "No Limit - The organization has unrestricted access with no subscription cap.",
  [SUBSCRIPTION_MODES.LIMIT_STRICT]:
    "Limit Strict - Access is blocked immediately when the subscription limit is exceeded.",
  [SUBSCRIPTION_MODES.LIMIT_WITH_GRACE]:
    "Limit With Grace - Access continues for a set number of days after the limit is exceeded before enforcement.",
};

export default function CreateSubscriptionForm({ onCancel }) {
  const { createSubscription, loading } = useSubscriptionStore();
  const { organizations, fetchOrganizations } = useOrganizationStore();
  const showToast = useContext(ToastContext);

  const [formData, setFormData] = useState({
    organizationId: "",
    mode: SUBSCRIPTION_MODES.LIMIT_WITH_GRACE,
    subscriptionEnabled: false,
    subscriptionExpiresAt: "",
    subscriptionLimit: "",
    graceDays: "",
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const isNoLimit = formData.mode === SUBSCRIPTION_MODES.NO_LIMIT;
  const isWithGrace = formData.mode === SUBSCRIPTION_MODES.LIMIT_WITH_GRACE;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const commonPayload = {
      organizationId: Number(formData.organizationId),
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

    const result = await createSubscription(payload);
    if (result.success) {
      showToast("Success", result.message || "Subscription created successfully");
      onCancel();
    } else {
      showToast(
        "Error",
        result.message || "Failed to create subscription",
        true
      );
    }
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
            <svg
              className="h-5 w-5 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8c-3.314 0-6 2.239-6 5s2.686 5 6 5 6-2.239 6-5-2.686-5-6-5zm0 0V6m0 12v-2m-4-3H6m12 0h-2"
              />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-gray-900">
              Create subscription
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Configure access limits for an organization
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all duration-200"
          >
            Cancel
          </button>

          <button
            type="submit"
            form="subscription-form"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Creating..." : "Create subscription"}
          </button>
        </div>
      </div>

      <form
        id="subscription-form"
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-xl border border-gray-200 bg-white"
      >
        <section className="border-b border-gray-200 px-6 py-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-base font-semibold text-gray-900">Subscription enabled</p>
              <p className="text-sm text-gray-500 mt-1">
                Allow this organization to access the platform
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                className={`relative inline-flex h-7 w-12 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${
                  formData.subscriptionEnabled ? "bg-indigo-600" : "bg-gray-200"
                }`}
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    subscriptionEnabled: !prev.subscriptionEnabled,
                  }))
                }
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ease-in-out ${
                    formData.subscriptionEnabled ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
              <span className="text-sm font-medium text-gray-700">
                {formData.subscriptionEnabled ? "Enabled" : "Disabled"}
              </span>
            </div>
          </div>
        </section>

        <section className="border-b border-gray-200 px-6 py-6">
          <p className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-3">
            Organization
          </p>
          <label
            htmlFor="organizationId"
            className="block text-sm font-medium text-gray-900 mb-2"
          >
            Organization <span className="text-red-400">*</span>
          </label>
          <select
            name="organizationId"
            id="organizationId"
            required
            value={formData.organizationId}
            onChange={handleChange}
            className="block w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Select organization</option>
            {organizations.map((organization) => (
              <option key={organization.id} value={organization.id}>
                {organization.name}
              </option>
            ))}
          </select>
          {organizations.length === 0 ? (
            <p className="mt-2 text-xs text-gray-500">No organizations found.</p>
          ) : (
            <p className="mt-2 text-xs text-gray-500">
              The organization this subscription will be applied to
            </p>
          )}
        </section>

        <section className="border-b border-gray-200 px-6 py-6">
          <p className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-3">
            Limit Configuration
          </p>

          <label
            htmlFor="mode"
            className="block text-sm font-medium text-gray-900 mb-2"
          >
            Mode <span className="text-red-400">*</span>
          </label>
          <select
            name="mode"
            id="mode"
            required
            value={formData.mode}
            onChange={handleChange}
            className="block w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-500"
          >
            <option value={SUBSCRIPTION_MODES.NO_LIMIT}>No Limit</option>
            <option value={SUBSCRIPTION_MODES.LIMIT_STRICT}>Limit Strict</option>
            <option value={SUBSCRIPTION_MODES.LIMIT_WITH_GRACE}>
              Limit With Grace
            </option>
          </select>

          <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
            <p className="text-sm text-gray-700">{modeDescriptions[formData.mode]}</p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {!isNoLimit && (
              <div>
                <label
                  htmlFor="subscriptionLimit"
                  className="block text-sm font-medium text-gray-900 mb-2"
                >
                  Subscription limit <span className="text-red-400">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  name="subscriptionLimit"
                  id="subscriptionLimit"
                  required={!isNoLimit}
                  placeholder="e.g. 100"
                  value={formData.subscriptionLimit}
                  onChange={handleChange}
                  className="block w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm text-gray-900 placeholder:text-gray-400 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-500"
                />
                <p className="mt-2 text-xs text-gray-500">Max number of members allowed</p>
              </div>
            )}

            {isWithGrace && (
              <div>
                <label
                  htmlFor="graceDays"
                  className="block text-sm font-medium text-gray-900 mb-2"
                >
                  Grace days <span className="text-red-400">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  name="graceDays"
                  id="graceDays"
                  required={isWithGrace}
                  placeholder="e.g. 7"
                  value={formData.graceDays}
                  onChange={handleChange}
                  className="block w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm text-gray-900 placeholder:text-gray-400 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-500"
                />
                <p className="mt-2 text-xs text-gray-500">
                  Days allowed over the limit before blocking
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="px-6 py-6">
          <p className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-3">
            Schedule
          </p>
          <label
            htmlFor="subscriptionExpiresAt"
            className="block text-sm font-medium text-gray-900 mb-2"
          >
            Expires on <span className="text-red-400">*</span>
          </label>
          <input
            type="date"
            name="subscriptionExpiresAt"
            id="subscriptionExpiresAt"
            required
            value={formData.subscriptionExpiresAt}
            onChange={handleChange}
            className="block w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-500"
          />
          <p className="mt-2 text-xs text-gray-500">
            Subscription becomes inactive after this date
          </p>
        </section>
      </form>
    </div>
  );
}
