"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative flex min-h-[560px] lg:min-h-[640px] w-full items-center overflow-hidden bg-[#16282C]">
      {/* Cinematic Background Image */}
      <Image
        src="/images/hero-vineyard.jpg"
        alt="Indian vineyard landscape at golden hour"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center scale-[1.01]"
      />

      {/* Subtle Editorial Dark Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#12262A]/82 via-[#183339]/55 to-[#12262A]/30" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#12262A]/60 via-transparent to-[#12262A]/40" />

      {/* Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-16 pt-32 sm:px-8 lg:pb-20 lg:pt-36">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl"
        >
          <p className="mb-5 text-[11px] font-medium uppercase tracking-[0.26em] text-[#F0EFF8]/90">
            ALLCHOVINE <span className="mx-2 text-[#B69B70]">|</span> INDUSTRY TALENT NETWORKS
          </p>

          <h1 className="font-display text-4xl font-extralight leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[60px]">
            Where Industry Talent Meets Opportunity.
          </h1>

          <p className="mt-6 max-w-xl text-base font-light leading-relaxed text-white/88 sm:text-[17px]">
            An exclusive professional network bringing together Alcobev talent,
            employers and recruitment partners across India.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-medium text-[#222B2D] shadow-md transition-all hover:bg-[#F8F6F0] hover:shadow-lg"
            >
              Explore Opportunities
              <ArrowRight className="h-4 w-4 text-[#245B66]" />
            </Link>
            <Link
              href="/employers"
              className="inline-flex items-center gap-2 rounded-full border border-white/55 bg-white/10 px-7 py-3.5 text-sm font-medium text-white backdrop-blur-sm transition-all hover:bg-white/20"
            >
              Find Talent
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
