import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Compass, Layers } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { EditorialPageHeader } from "@/components/shared/EditorialPageHeader";
import { FinalCtaSection } from "@/components/home/ProcessOpportunitiesTrustCta";

export const metadata: Metadata = {
  title: "About Allchovine",
  description:
    "Discover why Allchovine exists as India's specialised talent network exclusively dedicated to the Alcoholic Beverages industry.",
};

export default function AboutPage() {
  return (
    <PublicLayout>
      <EditorialPageHeader
        eyebrow="About Allchovine"
        title="Built exclusively for India's Alcoholic Beverages ecosystem."
        description="Allchovine bridges the gap between specialist Alcobev talent, progressive beverage companies, and sector-focused recruitment partners—grounded in discretion, domain fluency, and consent."
        primaryCta={{ label: "Join the Network", href: "/register" }}
        secondaryCta={{ label: "Explore Opportunities", href: "/jobs" }}
      />

      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-6 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="relative h-[400px] w-full overflow-hidden rounded-tr-[130px] rounded-br-[130px] rounded-tl-3xl rounded-bl-3xl shadow-lg">
              <Image
                src="/images/editorial-distillery.jpg"
                alt="Alcobev production leaders inspecting aging barrels"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>

          <div className="space-y-6 lg:col-span-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B69B70]">
              Why Allchovine Exists
            </p>
            <h2 className="font-display text-3xl font-light tracking-tight text-[#222B2D] sm:text-4xl">
              Generalist job boards miss what makes Alcobev leadership succeed.
            </h2>
            <p className="text-base leading-relaxed text-[#4C5A5C]">
              India&apos;s Alcoholic Beverages sector is shaped by state-by-state
              excise policy, distinct route-to-market models across General
              Trade, On-Trade HoReCa, CSD, and Modern Trade, and deep craft in
              distilling, viticulture, and brewing.
            </p>
            <p className="text-base leading-relaxed text-[#4C5A5C]">
              Allchovine creates a curated digital home where candidates own their
              narrative, employers verify their presence, and specialist
              recruitment consultancies collaborate transparently.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[#F8F6F0] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                icon: Compass,
                title: "Pan-India Sector Depth",
                body: "Covering every major Alcobev hub from Nashik vineyards and Goa craft distilleries to Mumbai, Bengaluru, and Delhi NCR commercial HQs.",
              },
              {
                icon: ShieldCheck,
                title: "Consent-First Architecture",
                body: "Private candidate profiles, verified organisations, and explicit permission gates before sharing resumes or contact numbers.",
              },
              {
                icon: Layers,
                title: "Future-Ready Intelligence",
                body: "Architected for explainable human-in-the-loop talent intelligence while preserving human judgement on every hiring decision.",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-3xl border border-[#E5DEC9] bg-white p-8"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#245B66]/10 text-[#245B66]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-medium text-[#222B2D]">
                    {card.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#526062]">
                    {card.body}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/industry"
              className="inline-flex items-center gap-2 rounded-full bg-[#245B66] px-7 py-3.5 text-sm font-medium text-white hover:bg-[#1C4952]"
            >
              Explore Industry Segments
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <FinalCtaSection />
    </PublicLayout>
  );
}
