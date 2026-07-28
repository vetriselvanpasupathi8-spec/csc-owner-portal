"use client";

import { useState, useEffect, useMemo } from "react";
import useOrganizationStore from "@/store/organization";
import { 
  Layers, 
  BarChart2, 
  User, 
  Lock, 
  Briefcase, 
  Calendar, 
  Sliders, 
  Heart, 
  Home, 
  ClipboardList 
} from "lucide-react";

// Centralized mapping linking UI tab IDs to actual configuration object keys
const GROUP_MAPPING = {
  modules: "modules",
  corporateOlympics: "corporateOlympics",
  profileFields: "profileFields",
  auth: "auth", // Handled separately via authProviders.providers
  enterprise: "enterpriseSettings",
  eventFormats: "eventFormats",
  eventSettings: "eventSettings",
  fitness: "fitnessSettings",
  houses: "houseSettings",
  registration: "registrationSettings",
};

export default function ConfigurationForm({
  organizationId,
  initialData,
  onCancel,
}) {
  const { updateOrganizationConfig, loading } = useOrganizationStore();

  const [configData, setConfigData] = useState(null);
  const [activeGroup, setActiveGroup] = useState("modules");

  useEffect(() => {
    if (initialData?.config) {
      const config = { ...initialData.config };

      if (config.featureFlags?.eventFormats) {
        const ef = { ...config.featureFlags.eventFormats };
        if (ef.mileathon === undefined && ef.challenge !== undefined) {
          ef.mileathon = ef.challenge;
        }
        delete ef.challenge;
        delete ef.challengeMileathon;
        config.featureFlags.eventFormats = ef;
      }

      setConfigData(config);
    }
  }, [initialData]);

  // Compute stats dynamically on value updates
  const stats = useMemo(() => {
    if (!configData) return {};
    const ff = configData.featureFlags || {};
    const countTrue = (obj) => Object.values(obj || {}).filter(Boolean).length;
    const countTotal = (obj) => Object.keys(obj || {}).length;

    return {
      modules: `${countTrue(ff.modules)}/${countTotal(ff.modules)}`,
      corporateOlympics: `${countTrue(ff.corporateOlympics)}/${countTotal(ff.corporateOlympics)}`,
      profileFields: `${countTrue(ff.profileFields)}/${countTotal(ff.profileFields || { name: 1, email: 1 })}`,
      auth: `${countTrue(configData.authProviders?.providers)}/6`,
      enterprise: `${countTrue(ff.enterpriseSettings)}/${countTotal(ff.enterpriseSettings)}`,
      eventFormats: `${countTrue(ff.eventFormats)}/${countTotal(ff.eventFormats)}`,
      eventSettings: `${countTrue(ff.eventSettings)}/${countTotal(ff.eventSettings)}`,
      fitness: `${countTrue(ff.fitnessSettings)}/${countTotal(ff.fitnessSettings)}`,
      houses: `${countTrue(ff.houseSettings)}/${countTotal(ff.houseSettings)}`,
      registration: `${countTrue(ff.registrationSettings)}/${countTotal(ff.registrationSettings)}`,
    };
  }, [configData]);

  if (!configData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading configuration...</p>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!configData) return;
    await updateOrganizationConfig(organizationId, configData);
    onCancel();
  };

  // --- Toggle Handlers ---
  const handleToggle = (groupKey, key) => {
    setConfigData((prev) => ({
      ...prev,
      featureFlags: {
        ...prev.featureFlags,
        [groupKey]: {
          ...prev.featureFlags?.[groupKey],
          [key]: !prev.featureFlags?.[groupKey]?.[key],
        },
      },
    }));
  };

  const handleProviderToggle = (provider) => {
    setConfigData((prev) => ({
      ...prev,
      authProviders: {
        ...prev.authProviders,
        providers: {
          ...prev.authProviders?.providers,
          [provider]: !prev.authProviders?.providers?.[provider],
        },
      },
    }));
  };

  const handleHouseSettingToggle = (setting) => {
    setConfigData((prev) => {
      const currentValue = prev.featureFlags?.houseSettings?.[setting];
      const newValue = !currentValue;
      let updated = { ...prev.featureFlags?.houseSettings, [setting]: newValue };

      if (setting === "enabled" && !newValue) {
        Object.keys(updated).forEach((k) => {
          if (k !== "numberOfHouses") updated[k] = false;
        });
      }
      if (
        (setting === "houseManagement" || setting === "houseBasedFixturesEnabled") &&
        !newValue
      ) {
        updated.houseBasedFixturesEnabled = false;
        updated.intraHouseFixturesEnabled = false;
        updated.interHouseFixturesEnabled = false;
        updated.intraToInterQualifierFixturesEnabled = false;
      }

      return {
        ...prev,
        featureFlags: { ...prev.featureFlags, houseSettings: updated },
      };
    });
  };

  const toggleAll = (tabId, value) => {
    const groupKey = GROUP_MAPPING[tabId];
    if (!groupKey || tabId === "auth") return;

    setConfigData((prev) => {
      const target = { ...prev.featureFlags?.[groupKey] };
      Object.keys(target).forEach((k) => (target[k] = value));
      return {
        ...prev,
        featureFlags: { ...prev.featureFlags, [groupKey]: target },
      };
    });
  };

  // --- Utility Formatting ---
  const formatName = (str) => {
    const specials = {
      qrCode: "QR Code",
      whyChooseCSC: "Why Choose CSC",
      eventCalendar: "Event Calendar",
      featureProducts: "Feature Products",
      myCoupons: "My Coupons",
      myEvents: "My Events",
      myRegistrations: "My Registrations",
      adBanner: "Ad Banner",
      allGames: "All Games",
      coRegister: "Co-Register",
      medalTally: "Medal Tally",
      rolemanagement: "Role Management",
      sportcategory: "Sport Category",
      sponsordetails: "Sponsor Details",
      sponsormanagement: "Sponsor Management",
    };
    return specials[str] || str.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase()).trim();
  };

  const configGroups = [
    { id: "modules", label: "Main Modules", icon: Layers, stat: stats.modules },
    { id: "corporateOlympics", label: "Corporate Olympics", icon: BarChart2, stat: stats.corporateOlympics },
    { id: "profileFields", label: "Profile Fields", icon: User, stat: stats.profileFields },
    { id: "auth", label: "Authentication", icon: Lock, stat: stats.auth },
    { id: "enterprise", label: "Enterprise", icon: Briefcase, stat: stats.enterprise },
    { id: "eventFormats", label: "Event Formats", icon: Calendar, stat: stats.eventFormats },
    { id: "eventSettings", label: "Event Settings", icon: Sliders, stat: stats.eventSettings },
    { id: "fitness", label: "Fitness", icon: Heart, stat: stats.fitness },
    { id: "houses", label: "Houses", icon: Home, stat: stats.houses },
    { id: "registration", label: "Registration", icon: ClipboardList, stat: stats.registration },
  ];

  const currentTargetGroup = GROUP_MAPPING[activeGroup];

  return (
    <div className="min-h-screen bg-gray-50/50 p-6">
      {/* Top Banner Details */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-indigo-100 shadow-md">
            {initialData?.name ? initialData.name.charAt(0).toUpperCase() : "A"}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-gray-900">{initialData?.name || "Acme Sports Club"}</h1>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                ● Active
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-0.5">acme.csc.app • Corporate • Configuration</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="main-config-form"
            disabled={loading}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50"
          >
            {loading ? "Saving changes..." : "Save Changes"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6 items-start">
        {/* Left Side: Configuration Groups Directory */}
        <div className="col-span-12 lg:col-span-4 bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider px-3 mb-3">Config Groups</p>
          <nav className="space-y-1">
            {configGroups.map((group) => {
              const IconComponent = group.icon;
              const isActive = activeGroup === group.id;

              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setActiveGroup(group.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 text-sm font-medium transition-all duration-150 rounded-xl relative ${
                    isActive
                      ? "bg-indigo-50/70 text-indigo-700 font-bold shadow-sm"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  {/* Left Active Accent Bar */}
                  {isActive && (
                    <div className="absolute left-0 top-2 bottom-2 w-1 bg-indigo-600 rounded-r-md" />
                  )}

                  <div className="flex items-center gap-3">
                    <IconComponent 
                      className={`h-5 w-5 stroke-[2] ${
                        isActive ? "text-indigo-600" : "text-gray-400"
                      }`} 
                    />
                    <span>{group.label}</span>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                    isActive ? "bg-indigo-100 text-indigo-800" : "bg-gray-100 text-gray-500"
                  }`}>
                    {group.stat}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Side: Tabular Content Pane */}
        <div className="col-span-12 lg:col-span-8 bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <form id="main-config-form" onSubmit={handleSubmit}>
            {/* Context Dynamic Action Header Bar */}
            <div className="border-b border-gray-200 bg-gray-50/70 px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-gray-900">{configGroups.find(g => g.id === activeGroup)?.label}</h2>
                <p className="text-xs text-gray-500 mt-0.5">Manage visibility, operational logic, and state constraints below.</p>
              </div>
              {activeGroup !== "auth" && activeGroup !== "houses" && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => toggleAll(activeGroup, true)}
                    className="text-xs font-semibold text-indigo-600 bg-white border border-gray-200 px-2.5 py-1.5 rounded-lg shadow-sm hover:bg-gray-50"
                  >
                    Enable all
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleAll(activeGroup, false)}
                    className="text-xs font-semibold text-gray-600 bg-white border border-gray-200 px-2.5 py-1.5 rounded-lg shadow-sm hover:bg-gray-50"
                  >
                    Disable all
                  </button>
                </div>
              )}
            </div>

            {/* Main Interactive Table / Options Board */}
            <div className="p-6">
              {/* MODULES & CORPORATE OLYMPICS */}
              {(activeGroup === "modules" || activeGroup === "corporateOlympics") && (
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 font-semibold text-gray-700">Feature Name</th>
                        <th className="px-6 py-3 font-semibold text-gray-700">Type</th>
                        <th className="px-6 py-3 text-right font-semibold text-gray-700">Status Toggle</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {Object.keys(configData.featureFlags?.[currentTargetGroup] || {}).map((key) => {
                        const isEnabled = configData.featureFlags?.[currentTargetGroup]?.[key] ?? false;
                        return (
                          <tr key={key} className="hover:bg-gray-50/50">
                            <td className="px-6 py-4 font-medium text-gray-900">{formatName(key)}</td>
                            <td className="px-6 py-4 text-xs text-gray-400 capitalize">{activeGroup}</td>
                            <td className="px-6 py-4 text-right">
                              <button
                                type="button"
                                onClick={() => handleToggle(currentTargetGroup, key)}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                  isEnabled ? "bg-indigo-600" : "bg-gray-200"
                                }`}
                              >
                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                  isEnabled ? "translate-x-6" : "translate-x-1"
                                }`} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* AUTHENTICATION */}
              {activeGroup === "auth" && (
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 font-semibold text-gray-700">Provider Strategy</th>
                        <th className="px-6 py-3 text-right font-semibold text-gray-700">Allowed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {Object.keys(configData.authProviders?.providers || {}).map((provider) => {
                        const isEnabled = configData.authProviders?.providers?.[provider] ?? false;
                        return (
                          <tr key={provider} className="hover:bg-gray-50/50">
                            <td className="px-6 py-4 font-medium text-gray-900 uppercase text-xs tracking-wider">{provider}</td>
                            <td className="px-6 py-4 text-right">
                              <button
                                type="button"
                                onClick={() => handleProviderToggle(provider)}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                  isEnabled ? "bg-indigo-600" : "bg-gray-200"
                                }`}
                              >
                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                  isEnabled ? "translate-x-6" : "translate-x-1"
                                }`} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* HOUSES */}
              {activeGroup === "houses" && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">Enable House Structure</p>
                      <p className="text-xs text-gray-500">Master flag governing intra/inter house setups.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleHouseSettingToggle("enabled")}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        configData.featureFlags?.houseSettings?.enabled ? "bg-indigo-600" : "bg-gray-200"
                      }`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        configData.featureFlags?.houseSettings?.enabled ? "translate-x-6" : "translate-x-1"
                      }`} />
                    </button>
                  </div>

                  {configData.featureFlags?.houseSettings?.enabled && (
                    <div className="border border-gray-200 rounded-xl overflow-hidden">
                      <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 font-semibold text-gray-700">House Matrix Parameters</th>
                            <th className="px-6 py-3 text-right font-semibold text-gray-700">State</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white">
                          {Object.keys(configData.featureFlags.houseSettings)
                            .filter((k) => k !== "enabled")
                            .map((key) => (
                              <tr key={key} className="hover:bg-gray-50/50">
                                <td className="px-6 py-4 font-medium text-gray-900">{formatName(key)}</td>
                                <td className="px-6 py-4 text-right">
                                  {key === "numberOfHouses" ? (
                                    <input
                                      type="number"
                                      className="w-20 rounded-lg border-gray-300 shadow-sm text-sm text-right focus:border-indigo-500 focus:ring-indigo-500"
                                      value={configData.featureFlags.houseSettings[key] || 0}
                                      onChange={(e) => {
                                        const val = parseInt(e.target.value, 10) || 0;
                                        setConfigData(p => ({
                                          ...p,
                                          featureFlags: {
                                            ...p.featureFlags,
                                            houseSettings: { ...p.featureFlags.houseSettings, numberOfHouses: val }
                                          }
                                        }));
                                      }}
                                      min="1"
                                    />
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => handleHouseSettingToggle(key)}
                                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                        configData.featureFlags.houseSettings[key] ? "bg-indigo-600" : "bg-gray-200"
                                      }`}
                                    >
                                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                        configData.featureFlags.houseSettings[key] ? "translate-x-6" : "translate-x-1"
                                      }`} />
                                    </button>
                                  )}
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* PROFILE FIELDS */}
              {activeGroup === "profileFields" && (
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 font-semibold text-gray-700">Field System Identifier</th>
                        <th className="px-6 py-3 font-semibold text-gray-700">Custom Display Label Override</th>
                        <th className="px-6 py-3 font-semibold text-gray-700">Editable</th>
                        <th className="px-6 py-3 text-right font-semibold text-gray-700">Active</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {Object.keys(configData.featureFlags?.profileFields || {}).map((field) => {
                        const isEnabled = configData.featureFlags?.profileFields?.[field] ?? true;
                        const isEditable = configData.featureFlags?.editableFields?.[field] ?? true;
                        const labelValue = configData.featureFlags?.profileFieldLabels?.[`${field}Label`] || "";

                        return (
                          <tr key={field} className="hover:bg-gray-50/50">
                            <td className="px-6 py-4 font-medium text-gray-900">{formatName(field)}</td>
                            <td className="px-6 py-4">
                              <input
                                type="text"
                                className="w-full max-w-xs rounded-lg border-gray-300 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                placeholder={`Default ${formatName(field)}`}
                                value={labelValue}
                                onChange={(e) => {
                                  setConfigData(p => ({
                                    ...p,
                                    featureFlags: {
                                      ...p.featureFlags,
                                      profileFieldLabels: {
                                        ...p.featureFlags.profileFieldLabels,
                                        [`${field}Label`]: e.target.value
                                      }
                                    }
                                  }));
                                }}
                              />
                            </td>
                            <td className="px-6 py-4">
                              <button
                                type="button"
                                onClick={() => {
                                  setConfigData(p => ({
                                    ...p,
                                    featureFlags: {
                                      ...p.featureFlags,
                                      editableFields: { ...p.featureFlags.editableFields, [field]: !isEditable }
                                    }
                                  }));
                                }}
                                className={`text-xs font-semibold px-2.5 py-1 rounded-md border ${
                                  isEditable ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-gray-50 text-gray-500 border-gray-200"
                                }`}
                              >
                                {isEditable ? "Yes" : "No"}
                              </button>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <button
                                type="button"
                                onClick={() => handleToggle("profileFields", field)}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                  isEnabled ? "bg-indigo-600" : "bg-gray-200"
                                }`}
                              >
                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                  isEnabled ? "translate-x-6" : "translate-x-1"
                                }`} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              {/* FALLBACK GENERAL LIST (Registration, Fitness, Enterprise, Event Settings, Event Formats) */}
              {!["modules", "corporateOlympics", "auth", "houses", "profileFields"].includes(activeGroup) && (
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 font-semibold text-gray-700">Property Configuration Key</th>
                        <th className="px-6 py-3 text-right font-semibold text-gray-700">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {Object.keys(configData.featureFlags?.[currentTargetGroup] || {}).map((key) => {
                        const isEnabled = configData.featureFlags?.[currentTargetGroup]?.[key] ?? false;

                        return (
                          <tr key={key} className="hover:bg-gray-50/50">
                            <td className="px-6 py-4 font-medium text-gray-900">{formatName(key)}</td>
                            <td className="px-6 py-4 text-right">
                              <button
                                type="button"
                                onClick={() => handleToggle(currentTargetGroup, key)}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                  isEnabled ? "bg-indigo-600" : "bg-gray-200"
                                }`}
                              >
                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                  isEnabled ? "translate-x-6" : "translate-x-1"
                                }`} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}