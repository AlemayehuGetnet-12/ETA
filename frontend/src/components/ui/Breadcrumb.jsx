import { Link } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";
import { getName } from "@/lib/utils";
import { useTranslation } from "react-i18next";

export default function Breadcrumb({ items = [] }) {
  const { i18n } = useTranslation();
  const lang = i18n.language;

  const getTo = (item) => {
    if (item.customTo) return item.customTo;
    if (item.tier === "REGIONAL") return `/regional-branches/${item.slug}`;
    return `/units/${item.slug}`;
  };

  return (
    <nav className="flex items-center gap-1 text-sm text-muted-foreground flex-wrap">
      <Link to="/" className="hover:text-foreground transition-colors">
        <Home className="h-3.5 w-3.5" />
      </Link>
      {items.map((item, i) => (
        <span key={item.id || i} className="flex items-center gap-1">
          <ChevronRight className="h-3 w-3 shrink-0" />
          {i < items.length - 1 ? (
            <Link
              to={getTo(item)}
              className="hover:text-foreground transition-colors truncate max-w-[180px]"
            >
              {getName(item, lang)}
            </Link>
          ) : (
            <span className="text-foreground font-medium truncate max-w-[200px]">
              {getName(item, lang)}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
