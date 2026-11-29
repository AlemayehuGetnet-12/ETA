import { useTranslation } from "react-i18next";
import { getDomainColor, cn } from "@/lib/utils";

export default function DomainBadge({ domain, tier, className }) {
  const { t } = useTranslation();
  const color = getDomainColor(domain);
  return (
    <span
      className={cn("inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold", className)}
      style={{ backgroundColor: color.bg, color: color.text }}
    >
      {tier ? t(`tiers.${tier}`) : t(`domains.${domain}`)}
    </span>
  );
}
