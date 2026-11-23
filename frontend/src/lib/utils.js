import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Domain → color token mapping (Ethiopian flag palette: green / yellow / red)
export const DOMAIN_COLORS = {
  GOVERNANCE:            { bg: "#15803D", text: "#ffffff", badge: "bg-[#15803D] text-white",      ring: "ring-[#22C55E]", light: "#22C55E" },
  EXECUTIVE_SUPPORT:     { bg: "#CA8A04", text: "#ffffff", badge: "bg-[#CA8A04] text-white",      ring: "ring-[#FCD34D]", light: "#FCD34D" },
  TECHNICAL_REGULATION:  { bg: "#059669", text: "#ffffff", badge: "bg-[#059669] text-white",      ring: "ring-[#A7F3D0]", light: "#A7F3D0" },
  INSPECTION_COMPLIANCE: { bg: "#DC2626", text: "#ffffff", badge: "bg-[#DC2626] text-white",      ring: "ring-[#FCA5A5]", light: "#FCA5A5" },
  ADMIN_SUPPORT:         { bg: "#65A30D", text: "#ffffff", badge: "bg-[#65A30D] text-white",      ring: "ring-[#D9F99D]", light: "#D9F99D" },
  CROSS_CUTTING:         { bg: "#D4A017", text: "#ffffff", badge: "bg-[#D4A017] text-white",      ring: "ring-[#FEF3C7]", light: "#FEF3C7" },
  REGIONAL:              { bg: "#166534", text: "#ffffff", badge: "bg-[#166534] text-white",      ring: "ring-[#86EFAC]", light: "#86EFAC" },
};

export const TIER_ORDER = [
  "GOVERNANCE","EXECUTIVE","EXEC_STAFF","DDG_DIVISION","DEPARTMENT","WORK_PROCESS","CROSS_CUTTING","REGIONAL"
];

export function getDomainColor(domain) {
  return DOMAIN_COLORS[domain] || DOMAIN_COLORS.GOVERNANCE;
}

// Get display name in active language
export function getName(unit, lang) {
  if (!unit) return "";
  return lang === "am" ? (unit.nameAm || unit.nameEn) : (unit.nameEn || unit.nameAm);
}

export function getMandate(unit, lang) {
  if (!unit) return "";
  return lang === "am" ? (unit.mandateAm || unit.mandateEn) : (unit.mandateEn || unit.mandateAm);
}

export function formatPercent(val) {
  return `${Math.round(val || 0)}%`;
}

// Build a flat list from nested tree
export function flattenTree(nodes, result = []) {
  for (const node of nodes || []) {
    result.push(node);
    if (node.children?.length) flattenTree(node.children, result);
  }
  return result;
}
