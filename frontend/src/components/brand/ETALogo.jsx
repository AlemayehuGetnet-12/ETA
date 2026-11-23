import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export default function ETALogo({
  size = "md",
  className,
  showText = true,
  invert = false,
}) {
  const cfg = {
    sm: { w: 90, h: 36, main: "text-[11px] font-bold", sub: "text-[9px]", gap: "gap-2" },
    md: { w: 115, h: 46, main: "text-xs font-bold", sub: "text-[10px]", gap: "gap-2.5" },
    lg: { w: 155, h: 62, main: "text-sm font-bold", sub: "text-xs", gap: "gap-3" },
  };

  const c = cfg[size] || cfg.md;

  return (
    <Link
      to="/"
      className={cn("inline-flex items-center group select-none", c.gap, className)}
      aria-label="Ethiopian Technology Authority — Home"
    >
      {/* Change "logo.png" below to match your exact file name inside public/images */}
      <img
        src="/images/logo.png"
        alt="Ethiopian Technology Authority Logo"
        style={{ width: `${c.w}px`, height: `${c.h}px`, minWidth: `${c.w}px` }}
        className="object-contain shrink-0 transition-transform duration-200 group-hover:scale-105"
      />

      {showText && (
        <>
          <div
            className="w-px self-stretch shrink-0"
            style={{
              backgroundColor: invert
                ? "rgba(255,255,255,0.3)"
                : "rgba(30,63,110,0.2)",
            }}
          />
          <div className="flex flex-col leading-tight min-w-0">
            <span
              className={cn(
                "font-ethiopic font-semibold tracking-tight truncate",
                c.sub
              )}
              style={{ color: invert ? "#45a738" : "#1E3F6E" }}
            >
              የኢትዮጵያ ቴክኖሎጂ ባለስልጣን
            </span>
            <span
              className={cn("font-sans tracking-tight truncate", c.main)}
              style={{ color: invert ? "#a81d91" : "#1E3F6E" }}
            >
              Ethiopian Technology Authority
            </span>
          </div>
        </>
      )}
    </Link>
  );
}
