export const ORGANIZATION_TYPES = [
  { value: "CORPORATE", label: "Corporate" },
  { value: "NONPROFIT", label: "Nonprofit" },
  { value: "EDUCATIONAL", label: "Educational" },
  { value: "GOVERNMENT", label: "Government" },
  { value: "SCHOOL", label: "School" },
  { value: "COLLEGE", label: "College" },
  { value: "OTHERS", label: "Others" },
];

export const normalizeOrganizationType = (type) => {
  if (!type) return "CORPORATE";
  const cleaned = type.toString().trim().toUpperCase();

  if (cleaned === "OTHER") return "OTHERS";
  if (cleaned === "NON PROFIT" || cleaned === "NON-PROFIT") return "NONPROFIT";

  return ORGANIZATION_TYPES.some((item) => item.value === cleaned)
    ? cleaned
    : "CORPORATE";
};

export const getOrganizationTypeLabel = (type) => {
  const value = type?.toString().trim().toUpperCase();
  return ORGANIZATION_TYPES.find((item) => item.value === value)?.label || "Corporate";
};
