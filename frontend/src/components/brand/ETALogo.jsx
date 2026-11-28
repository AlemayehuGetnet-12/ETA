import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import logoImg from "@/assets/logo.png";

/**
 * Official ETA Logo — logo.png with professional border
 * NOTE: invert prop now only affects the TEXT color, NOT the logo image.
 *       The logo image is always shown in its original colors.
 */
export default function ETALogo({
  size = "md",
  className,
  showText = true,
  invert = false,
}) {
  const cfg = {
    sm: { imgH: 28, padCls: "p-1 rounded-lg",    main: "text-[11px] font-bold", sub: "text-[9px]",  gap: "gap-2"   },
    md: { imgH: 36, padCls: "p-1.5 rounded-xl",  main: "text-xs font-bold",     sub: "text-[10px]", gap: "gap-2.5" },
    lg: { imgH: 48, padCls: "p-2 rounded-xl",    main: "text-sm font-bold",     sub: "text-xs",     gap: "gap-3"   },
  };
  const c = cfg[size] || cfg.md;

  // Text color depends on background
  const textColor    = invert ? "#ffffff"                : "#1E3F6E";
  const dividerColor = invert ? "rgba(255,255,255,0.3)" : "rgba(13,148,136,0.3)";

  // Border: red border, silver background — always, both surfaces
  const borderStyle = {
    border:          "2.5px solid #DC2626",
    backgroundColor: "#C0C0C0",
    boxShadow:       "0 0 0 1px rgba(220,38,38,0.3), 0 2px 8px rgba(0,0,0,0.2)",
  };

  return (
    <Link
      to="/"
      className={cn("inline-flex items-center group select-none", c.gap, className)}
      aria-label="Ethiopian Technology Authority — Home"
    >
      {/* ── Logo image — NEVER inverted so colors always show correctly ── */}
      <div
        className={cn(
          "shrink-0 flex items-center justify-center transition-all duration-200",
          "group-hover:scale-105",
          c.padCls
        )}
        style={borderStyle}
      >
        <img
          src={logoImg}
          alt="ETA Logo"
          style={{
            height:     c.imgH,
            width:      "auto",
            objectFit:  "contain",
            display:    "block",
            // ⚠️ No filter — always show original navy+green logo colors
            filter:     "none",
          }}
          draggable={false}
          onError={(e) => {
            // Fallback: hide broken image
            e.currentTarget.style.display = "none";
          }}
        />
      </div>

      {/* ── Bilingual stacked title ── */}
      {showText && (
        <>
          <div
            className="w-px self-stretch shrink-0 rounded-full"
            style={{ backgroundColor: dividerColor }}
          />
          <div className="flex flex-col leading-tight min-w-0">
            <span
              className={cn("font-ethiopic font-semibold tracking-tight truncate", c.sub)}
              style={{ color: textColor }}
            >
              የኢትዮጵያ ቴክኖሎጂ ባለስልጣን
            </span>
            <span
              className={cn("font-sans tracking-tight truncate", c.main)}
              style={{ color: textColor }}
            >
              Ethiopian Technology Authority
            </span>
          </div>
        </>
      )}
    </Link>
  );
}
