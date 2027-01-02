import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { EditorialPageHeader } from "@/components/shared/EditorialPageHeader";
import { FinalCtaSection } from "@/components/home/ProcessOpportunitiesTrustCta";
import {
  INDUSTRY_SEGMENTS,
  FUNCTIONAL_ROLES,
  SALES_CHANNELS,
} from "@/lib/constants/alcobev";

export const metadata: Metadata = {
  title: "Industry Coverage",
  description:
    "Explore Allchovine coverage across Spirits & IMFL, Imported Spirits, Wine & Champagne, Beer & Craft Beer, and Non-Alcoholic & Low-Alcohol beverages in India.",
};

export default function IndustryPage() {
  return (
    <PublicLayout>
      <EditorialPageHeader
        eyebrow="Industry Coverage"
        title="Five vertical domains. One unified Alcobev network."
        description="Allchovine maps specialist leadership, technical craft, and commercial execution across every major alcoholic and low-alcohol beverage category in India."
        primaryCta={{ label: "Browse Open Opportunities", href: "/jobs" }}
        secondaryCta={{ label: "Join Allchovine", href: "/register" }}
      />

      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl space-y-16 px-6 sm:px-8">
          {INDUSTRY_SEGMENTS.map((segment, index) => (
            <div
              key={segment.slug}
              className="grid grid-cols-1 items-center gap-10 rounded-3xl border border-[#E5E8E7] bg-[#F8F6F0]/45 p-6 sm:p-10 lg:grid-cols-12"
            >
              <div
                className={`lg:col-span-5 ${
                  index % 2 === 1 ? "lg:order-2" : "lg:order-1"
                }`}
              >
                <div className="relative h-64 sm:h-72 w-full overflow-hidden rounded-2xl">
                  <Image
                    src={segment.image}
                    alt={segment.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                </div>
              </div>

              <div
                className={`lg:col-span-7 ${
                  index % 2 === 1 ? "lg:order-1" : "lg:order-2"
                }`}
              >
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B69B70]">
                  Segment 0{index + 1}
                </span>
                <h2 className="mt-2 font-display text-2xl font-light text-[#222B2D] sm:text-3xl">
                  {segment.title}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#4C5A5C]">
                  {segment.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {segment.roles.map((role) => (
                    <span
                      key={role}
                      className="rounded-full border border-[#DCE1E1] bg-white px-3.5 py-1.5 text-xs font-medium text-[#245B66]"
                    >
                      {role}
                    </span>
                  ))}
                </div>

                <div className="mt-7">
                  <Link
                    href={`/jobs?segment=${encodeURIComponent(segment.title)}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#245B66] px-6 py-2.5 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-[#1C4952]"
                  >
                    View {segment.shortTitle} Roles
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#F0EFF8] py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 sm:px-8 lg:grid-cols-2">
          <div className="rounded-3xl bg-white p-8 shadow-sm">
            <h3 className="font-display text-2xl font-light text-[#222B2D]">
              Functional Disciplines
            </h3>
            <ul className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-sm text-[#4C5A5C]">
              {FUNCTIONAL_ROLES.map((r) => (
                <li key={r} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#245B66]" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl bg-white p-8 shadow-sm">
            <h3 className="font-display text-2xl font-light text-[#222B2D]">
              Sales &amp; Route-to-Market Channels
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm text-[#4C5A5C]">
              {SALES_CHANNELS.map((c) => (
                <li key={c} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B69B70]" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <FinalCtaSection />
    </PublicLayout>
  );
}
