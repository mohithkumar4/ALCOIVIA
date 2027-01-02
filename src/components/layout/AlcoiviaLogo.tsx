import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface AlcoiviaLogoProps {
  variant?: "light" | "dark";
  showTagline?: boolean;
  href?: string;
  className?: string;
}

export function AlcoiviaLogo({
  variant = "dark",
  showTagline = false,
  href = "/",
  className,
}: AlcoiviaLogoProps) {
  const isLight = variant === "light";

  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-3 group", className)}
      aria-label="ALLCHOVINE — Industry Talent Networks"
    >
      {/* Refined abstract emblem: interconnected triad / botanical cluster */}
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-300 group-hover:scale-105"
      >
        <circle
          cx="18"
          cy="18"
          r="16.5"
          stroke={isLight ? "rgba(255,255,255,0.45)" : "rgba(36,91,102,0.25)"}
          strokeWidth="1"
        />
        <circle
          cx="18"
          cy="11.5"
          r="3.2"
          fill={isLight ? "#FFFFFF" : "#245B66"}
        />
        <circle
          cx="12.5"
          cy="21"
          r="3.2"
          fill={isLight ? "#F0EFF8" : "#397B86"}
        />
        <circle
          cx="23.5"
          cy="21"
          r="3.2"
          fill="#B69B70"
        />
        <path
          d="M18 14.7L14.2 18.8M18 14.7L21.8 18.8M15.7 21H20.3"
          stroke={isLight ? "rgba(255,255,255,0.65)" : "rgba(36,91,102,0.45)"}
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>

      <div className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[17px] font-semibold tracking-[0.22em] transition-colors",
            isLight ? "text-white" : "text-[#222B2D]"
          )}
        >
          ALLCHOVINE
        </span>
        {showTagline && (
          <span
            className={cn(
              "mt-1 text-[10px] font-medium uppercase tracking-[0.2em]",
              isLight ? "text-white/75" : "text-[#5B696B]"
            )}
          >
            Industry Talent Networks
          </span>
        )}
      </div>
    </Link>
  );
}
