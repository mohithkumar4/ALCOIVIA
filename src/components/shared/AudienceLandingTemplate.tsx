import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { EditorialPageHeader } from "./EditorialPageHeader";
import { FinalCtaSection } from "@/components/home/ProcessOpportunitiesTrustCta";

interface Pillar {
  title: string;
  description: string;
}

interface AudienceLandingProps {
  eyebrow: string;
  title: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  image: string;
  imageAlt: string;
  sectionTitle: string;
  sectionLead: string;
  pillars: Pillar[];
  workflowTitle: string;
  workflowSteps: { step: string; title: string; detail: string }[];
}

export function AudienceLandingTemplate({
  eyebrow,
  title,
  description,
  primaryCta,
  secondaryCta,
  image,
  imageAlt,
  sectionTitle,
  sectionLead,
  pillars,
  workflowTitle,
  workflowSteps,
}: AudienceLandingProps) {
  return (
    <>
      <EditorialPageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        primaryCta={primaryCta}
        secondaryCta={secondaryCta}
      />

      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="font-display text-3xl font-light tracking-tight text-[#222B2D] sm:text-4xl">
              {sectionTitle}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4C5A5C]">
              {sectionLead}
            </p>
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {pillars.map((pillar) => (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-[#E5E8E7] bg-[#F8F6F0]/55 p-5"
                >
                  <CheckCircle2 className="h-5 w-5 text-[#245B66]" />
                  <h3 className="mt-3 font-display text-base font-medium text-[#222B2D]">
                    {pillar.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#526062]">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-[380px] sm:h-[460px] w-full overflow-hidden rounded-tl-[120px] rounded-bl-[120px] rounded-tr-3xl rounded-br-3xl shadow-[0_20px_50px_rgba(34,43,45,0.09)]">
              <Image
                src={image}
                alt={imageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#F8F6F0] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <h2 className="font-display text-3xl font-light tracking-tight text-[#222B2D]">
            {workflowTitle}
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {workflowSteps.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-[#E5DEC9] bg-white p-7"
              >
                <span className="font-display text-3xl font-extralight text-[#B69B70]">
                  {item.step}
                </span>
                <h3 className="mt-4 font-display text-lg font-medium text-[#222B2D]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#526062]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10">
            <Link
              href={primaryCta.href}
              className="inline-flex items-center gap-2 rounded-full bg-[#245B66] px-7 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#1C4952]"
            >
              {primaryCta.label}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <FinalCtaSection />
    </>
  );
}
