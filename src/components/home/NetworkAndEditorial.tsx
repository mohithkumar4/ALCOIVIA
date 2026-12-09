import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import { Reveal } from "@/components/shared/MotionPrimitives";

const COMMUNITIES = [
  {
    eyebrow: "A. For Candidates",
    headline: "Build your professional identity within the Alcobev industry.",
    features: [
      "Create a structured Alcobev professional profile",
      "Upload your resume with private document storage",
      "Highlight segment, product, and channel expertise",
      "Discover relevant pan-India industry opportunities",
      "Control profile visibility with precision",
      "Approve candidate information sharing before disclosure",
    ],
    ctaLabel: "Join as a Candidate",
    ctaHref: "/register?role=candidate",
    learnHref: "/candidates",
    accentBg: "bg-white",
  },
  {
    eyebrow: "B. For Employers",
    headline: "Find professionals who understand your industry.",
    features: [
      "Register and verify your beverage organisation",
      "Publish targeted commercial, operations, and craft roles",
      "Discover relevant Alcobev professionals across India",
      "Shortlist talent by segment, channel, and experience",
      "Request explicit candidate consent before contact",
      "Manage hiring requirements in one workspace",
    ],
    ctaLabel: "Hire Talent",
    ctaHref: "/register?role=employer",
    learnHref: "/employers",
    accentBg: "bg-[#F0EFF8]/70",
  },
  {
    eyebrow: "C. For Recruitment Partners",
    headline: "Connect your recruitment expertise with specialised talent.",
    features: [
      "Register your specialist executive search consultancy",
      "Submit and manage client hiring mandates",
      "Discover authorised candidates with clear consent trails",
      "Organise candidate shortlists across active mandates",
      "Track recruitment assignments and progression",
    ],
    ctaLabel: "Become a Partner",
    ctaHref: "/register?role=partner",
    learnHref: "/partners",
    accentBg: "bg-white",
  },
];

export function NetworkCommunitiesSection() {
  return (
    <section className="bg-[#F8F6F0] py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#397B86]">
              The ALCOIVIA Ecosystem
            </p>
            <h2 className="mt-3 font-display text-3xl font-light tracking-tight text-[#222B2D] sm:text-4xl lg:text-[42px]">
              One industry. Three connected communities.
            </h2>
          </div>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-3">
          {COMMUNITIES.map((item, idx) => (
            <Reveal key={item.eyebrow} delay={idx * 0.08}>
              <div
                className={`flex h-full flex-col justify-between rounded-3xl border border-[#E5DEC9]/80 ${item.accentBg} p-8 shadow-[0_6px_30px_rgba(34,43,45,0.04)]`}
              >
                <div>
                  <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B69B70]">
                    {item.eyebrow}
                  </span>
                  <h3 className="mt-3 font-display text-2xl font-light leading-snug text-[#222B2D]">
                    {item.headline}
                  </h3>

                  <ul className="mt-7 space-y-3.5">
                    {item.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-3 text-sm text-[#4C5A5C]"
                      >
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#245B66]/10 text-[#245B66]">
                          <Check className="h-3 w-3" />
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-9 flex flex-wrap items-center gap-4 border-t border-[#E5E8E7] pt-6">
                  <Link
                    href={item.ctaHref}
                    className="inline-flex items-center gap-2 rounded-full bg-[#245B66] px-6 py-3 text-xs font-medium uppercase tracking-wider text-white transition-colors hover:bg-[#1C4952]"
                  >
                    {item.ctaLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={item.learnHref}
                    className="text-xs font-medium text-[#397B86] underline-offset-4 hover:underline"
                  >
                    Learn more
                  </Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const EDITORIAL_BLOCKS = [
  {
    eyebrow: "Domain Precision",
    title: "Industry understanding makes the difference.",
    body: "Successful recruitment goes beyond matching job titles. It requires understanding industry segments, state-level excise dynamics, sales channels, product knowledge, experience and professional capabilities.",
    image: "/images/editorial-distillery.jpg",
    imageAlt: "Master blenders inspecting oak maturation casks in an Indian distillery",
    imageOnLeft: false,
  },
  {
    eyebrow: "Pan-India Reach",
    title: "Built for India's diverse beverage corridors.",
    body: "From distillery operations and Nashik vineyards to Mumbai corporate headquarters, Bengaluru craft taprooms, and regional General Trade or HoReCa leadership—ALCOIVIA maps talent to real market realities.",
    image: "/images/editorial-meeting.jpg",
    imageAlt: "Indian beverage executives collaborating in a glass boardroom",
    imageOnLeft: true,
  },
  {
    eyebrow: "Craft & Discretion",
    title: "Human-centred representation with lasting respect.",
    body: "Leadership transitions in Indian Alcobev demand discretion. Candidates maintain authority over every profile view and contact request, ensuring trust for both established leaders and emerging talent.",
    image: "/images/editorial-hospitality.jpg",
    imageAlt: "Artisanal citrus zest expressed over an amber cocktail glass",
    imageOnLeft: false,
  },
];

export function EditorialShowcaseSection() {
  return (
    <section className="bg-[#F4F5F6] py-20 sm:py-24 lg:py-28 overflow-hidden">
      <div className="mx-auto max-w-7xl space-y-20 px-6 sm:px-8 lg:space-y-28">
        {EDITORIAL_BLOCKS.map((block, index) => (
          <Reveal key={block.title} delay={index * 0.05}>
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
              {/* Text Block */}
              <div
                className={`lg:col-span-5 ${
                  block.imageOnLeft ? "lg:order-2" : "lg:order-1"
                }`}
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B69B70]">
                  {block.eyebrow}
                </p>
                <h2 className="mt-3 font-display text-3xl font-light leading-snug tracking-tight text-[#222B2D] sm:text-4xl">
                  {block.title}
                </h2>
                <p className="mt-5 text-base leading-relaxed text-[#4C5A5C]">
                  {block.body}
                </p>
              </div>

              {/* Asymmetric Rounded Editorial Image (inspired by Wine & Spirits screenshot) */}
              <div
                className={`lg:col-span-7 ${
                  block.imageOnLeft ? "lg:order-1" : "lg:order-2"
                }`}
              >
                <div
                  className={`relative h-[320px] sm:h-[400px] lg:h-[430px] w-full overflow-hidden shadow-[0_20px_50px_rgba(34,43,45,0.1)] ${
                    block.imageOnLeft
                      ? "rounded-tr-[110px] rounded-br-[110px] rounded-tl-3xl rounded-bl-3xl sm:rounded-tr-[150px] sm:rounded-br-[150px]"
                      : "rounded-tl-[110px] rounded-bl-[110px] rounded-tr-3xl rounded-br-3xl sm:rounded-tl-[150px] sm:rounded-bl-[150px]"
                  }`}
                >
                  <Image
                    src={block.image}
                    alt={block.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </Reveal>
        ))}

        <Reveal>
          <div className="pt-4 text-center">
            <Link
              href="/about"
              className="inline-flex items-center gap-2 rounded-full bg-[#245B66] px-8 py-3.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-[#1C4952]"
            >
              Discover the ALCOIVIA Philosophy
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
