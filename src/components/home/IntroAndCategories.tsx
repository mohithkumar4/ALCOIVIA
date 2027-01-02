import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { INDUSTRY_SEGMENTS } from "@/lib/constants/alcobev";
import { Reveal } from "@/components/shared/MotionPrimitives";

export function IntroductionSection() {
  return (
    <section className="bg-[#F0EFF8] py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-4xl px-6 text-center sm:px-8">
        <Reveal>
          <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#397B86]">
            India&apos;s Dedicated Alcobev Network
          </p>
          <h2 className="font-display text-3xl font-light leading-[1.22] tracking-tight text-[#222B2D] sm:text-4xl lg:text-[42px]">
            Building meaningful connections across India&apos;s Alcoholic
            Beverages industry.
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#4C5A5C] sm:text-[17px]">
            From spirits and wine to beer and emerging beverage categories,
            Allchovine brings specialised professionals and industry organisations
            together through one dedicated talent network.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

export function IndustryCoverageSection() {
  return (
    <section className="bg-white py-20 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B69B70]">
                Industry Coverage
              </p>
              <h2 className="mt-3 font-display text-3xl font-light tracking-tight text-[#222B2D] sm:text-4xl">
                Specialised across every segment of Indian Alcobev.
              </h2>
            </div>
            <Link
              href="/industry"
              className="inline-flex items-center gap-2 self-start rounded-full border border-[#245B66]/25 px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-[#245B66] transition-colors hover:bg-[#245B66] hover:text-white md:self-auto"
            >
              Explore All Segments
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {INDUSTRY_SEGMENTS.map((segment, index) => (
            <Reveal
              key={segment.slug}
              delay={index * 0.06}
              className={
                index === 3 ? "lg:col-span-1" : index === 4 ? "md:col-span-2 lg:col-span-2" : ""
              }
            >
              <Link
                href={`/jobs?segment=${encodeURIComponent(segment.title)}`}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#E5E8E7] bg-[#F8F6F0]/55 transition-all duration-300 hover:-translate-y-1 hover:border-[#397B86]/40 hover:shadow-[0_18px_40px_rgba(36,91,102,0.08)]"
              >
                <div className="relative h-60 w-full overflow-hidden bg-[#E9ECEB]">
                  <Image
                    src={segment.image}
                    alt={segment.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#16282C]/35 via-transparent to-transparent" />
                </div>

                <div className="flex flex-1 flex-col justify-between p-7">
                  <div>
                    <h3 className="font-display text-xl font-medium tracking-tight text-[#222B2D] group-hover:text-[#245B66]">
                      {segment.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#526062]">
                      {segment.description}
                    </p>
                  </div>

                  <div className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#245B66]">
                    <span>Explore category</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
