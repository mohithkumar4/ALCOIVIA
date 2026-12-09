import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Briefcase,
  Lock,
  ShieldCheck,
  Eye,
  Building2,
  FileCheck2,
  MessageSquareLock,
} from "lucide-react";
import { Reveal } from "@/components/shared/MotionPrimitives";
import { JobCard } from "@/components/shared/JobCard";
import type { Job } from "@/types/database";

const PROCESS_STEPS = [
  {
    number: "01",
    title: "Join the Network",
    description:
      "Alcobev professionals create structured, confidential profiles highlighting segments, channels, and leadership scope.",
  },
  {
    number: "02",
    title: "Discover Talent",
    description:
      "Verified employers and authorised recruitment partners search relevant industry capabilities with precision.",
  },
  {
    number: "03",
    title: "Connect with Consent",
    description:
      "Candidates review every request and explicitly approve who may access their private identity and resume.",
  },
  {
    number: "04",
    title: "Build Opportunities",
    description:
      "Recruiters, hiring leaders, and candidates progress seamlessly through transparent hiring milestones.",
  },
];

export function HowItWorksSection() {
  return (
    <section className="bg-white py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#397B86]">
              How ALCOIVIA Works
            </p>
            <h2 className="mt-3 font-display text-3xl font-light tracking-tight text-[#222B2D] sm:text-4xl">
              Four deliberate steps from discovery to placement.
            </h2>
          </div>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((step, i) => (
            <Reveal key={step.number} delay={i * 0.08}>
              <div className="relative flex h-full flex-col rounded-2xl border border-[#E5E8E7] bg-[#F8F6F0]/50 p-7">
                <span className="font-display text-4xl font-extralight text-[#B69B70]">
                  {step.number}
                </span>
                <h3 className="mt-5 font-display text-lg font-medium text-[#222B2D]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#526062]">
                  {step.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FeaturedOpportunitiesSection({ jobs }: { jobs: Job[] }) {
  return (
    <section className="border-t border-[#EAECEC] bg-[#F8F6F0]/65 py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B69B70]">
                Featured Opportunities
              </p>
              <h2 className="mt-3 font-display text-3xl font-light tracking-tight text-[#222B2D] sm:text-4xl">
                Curated mandates across India&apos;s Alcobev sector.
              </h2>
            </div>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 self-start rounded-full bg-[#245B66] px-6 py-3 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-[#1C4952] md:self-auto"
            >
              View All Opportunities
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Reveal>

        {jobs.length > 0 ? (
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {jobs.map((job, idx) => (
              <Reveal key={job.id} delay={idx * 0.05}>
                <JobCard job={job} />
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal>
            <div className="mt-12 rounded-3xl border border-dashed border-[#C7D1D3] bg-white p-10 text-center sm:p-14">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F0EFF8] text-[#245B66]">
                <Briefcase className="h-6 w-6" />
              </div>
              <h3 className="mt-5 font-display text-2xl font-light text-[#222B2D]">
                Live mandates appear here as employers publish roles.
              </h3>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#526062]">
                ALCOIVIA publishes only verified industry opportunities—never
                placeholder listings. Join the network as a candidate for early
                role visibility, or register as an employer to publish your
                first vacancy.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/register?role=candidate"
                  className="inline-flex items-center gap-2 rounded-full bg-[#245B66] px-6 py-3 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-[#1C4952]"
                >
                  Join as Candidate
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/register?role=employer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#245B66]/30 px-6 py-3 text-xs font-medium uppercase tracking-wider text-[#245B66] transition-colors hover:bg-[#245B66]/5"
                >
                  Post an Opportunity
                </Link>
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}

const TRUST_ITEMS = [
  {
    icon: Lock,
    title: "Private Candidate Profiles",
    description:
      "Your career details stay protected from public search engines and unauthorised browsing.",
  },
  {
    icon: FileCheck2,
    title: "Secure Document Storage",
    description:
      "Resumes and certificates live in encrypted private buckets accessed only via short-lived signed links.",
  },
  {
    icon: Eye,
    title: "Controlled Profile Visibility",
    description:
      "Choose whether your anonymised expertise is discoverable or restricted solely to direct applications.",
  },
  {
    icon: Building2,
    title: "Employer Verification",
    description:
      "Employers and recruitment consultancies undergo verification before accessing talent discovery.",
  },
  {
    icon: ShieldCheck,
    title: "Explicit Sharing Consent",
    description:
      "Personal contact details and resumes are never disclosed until you review and approve the request.",
  },
  {
    icon: MessageSquareLock,
    title: "Transparent Communication",
    description:
      "Every contact request, consent grant, and withdrawal is logged clearly for complete accountability.",
  },
];

export function TrustAndPrivacySection() {
  return (
    <section className="bg-[#F0EFF8] py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#397B86]">
              Trust &amp; Governance
            </p>
            <h2 className="mt-3 font-display text-3xl font-light tracking-tight text-[#222B2D] sm:text-4xl lg:text-[42px]">
              Your professional identity. Your control.
            </h2>
            <p className="mt-4 text-base text-[#4C5A5C]">
              Built from the ground up for confidentiality in a close-knit
              industry.
            </p>
          </div>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {TRUST_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} delay={idx * 0.05}>
                <div className="h-full rounded-2xl border border-white/80 bg-white/85 p-7 backdrop-blur-sm shadow-[0_4px_24px_rgba(36,91,102,0.04)]">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#245B66]/10 text-[#245B66]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-medium text-[#222B2D]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#526062]">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function FinalCtaSection() {
  return (
    <section className="relative overflow-hidden bg-[#182E33] py-24 sm:py-32">
      <Image
        src="/images/final-cta-vineyard.jpg"
        alt="Indian vineyard terraces at twilight"
        fill
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-[#142A2F]/70" />

      <div className="relative z-10 mx-auto max-w-4xl px-6 text-center sm:px-8">
        <Reveal>
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#B69B70]">
            ALCOIVIA | Pan-India Alcobev Network
          </p>
          <h2 className="mt-4 font-display text-3xl font-extralight leading-tight tracking-tight text-white sm:text-5xl">
            Your next industry connection starts here.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base font-light text-white/85">
            Join India&apos;s specialist talent ecosystem for Spirits, Wine,
            Craft Beer, and emerging beverages.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-medium text-[#222B2D] shadow-md transition-all hover:bg-[#F8F6F0]"
            >
              Join ALCOIVIA
              <ArrowRight className="h-4 w-4 text-[#245B66]" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-white/55 bg-white/10 px-8 py-3.5 text-sm font-medium text-white backdrop-blur-sm transition-all hover:bg-white/20"
            >
              Connect with Our Team
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
