import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface EditorialPageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  bgTone?: "lavender" | "ivory" | "white";
  primaryCta?: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
}

export function EditorialPageHeader({
  eyebrow,
  title,
  description,
  bgTone = "lavender",
  primaryCta,
  secondaryCta,
}: EditorialPageHeaderProps) {
  const bgClass =
    bgTone === "lavender"
      ? "bg-[#F0EFF8]"
      : bgTone === "ivory"
      ? "bg-[#F8F6F0]"
      : "bg-white border-b border-[#E5E8E7]";

  return (
    <section className={`${bgClass} pb-16 pt-32 sm:pb-20 sm:pt-36`}>
      <div className="mx-auto max-w-5xl px-6 sm:px-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#397B86]">
          {eyebrow}
        </p>
        <h1 className="mt-4 font-display text-3xl font-extralight leading-[1.14] tracking-tight text-[#222B2D] sm:text-5xl">
          {title}
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#4C5A5C] sm:text-lg">
          {description}
        </p>

        {(primaryCta || secondaryCta) && (
          <div className="mt-8 flex flex-wrap items-center gap-4">
            {primaryCta && (
              <Link
                href={primaryCta.href}
                className="inline-flex items-center gap-2 rounded-full bg-[#245B66] px-7 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#1C4952]"
              >
                {primaryCta.label}
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
            {secondaryCta && (
              <Link
                href={secondaryCta.href}
                className="inline-flex items-center gap-2 rounded-full border border-[#245B66]/30 bg-white px-7 py-3 text-sm font-medium text-[#245B66] transition-colors hover:bg-[#245B66]/5"
              >
                {secondaryCta.label}
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
