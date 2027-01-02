import React from "react";
import Image from "next/image";
import Link from "next/link";
import { AlcoiviaLogo } from "@/components/layout/AlcoiviaLogo";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-12">
      {/* Left Editorial Visual Panel */}
      <div className="relative hidden overflow-hidden bg-[#182E33] lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <Image
          src="/images/final-cta-vineyard.jpg"
          alt="Indian vineyard estate at twilight"
          fill
          sizes="42vw"
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#142A2F]/75 via-[#142A2F]/55 to-[#142A2F]/85" />

        <div className="relative z-10">
          <AlcoiviaLogo variant="light" showTagline />
        </div>

        <div className="relative z-10 space-y-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B69B70]">
            India&apos;s Alcobev Talent Network
          </p>
          <h2 className="font-display text-3xl font-extralight leading-snug text-white">
            Where specialised beverage talent and discerning organisations
            connect with discretion.
          </h2>
          <p className="text-sm text-white/75">
            Spirits &amp; IMFL · Luxury Imports · Wine &amp; Champagne · Craft
            Beer · No-Lo Botanicals
          </p>
        </div>
      </div>

      {/* Right Form Area */}
      <div className="flex flex-col justify-between bg-[#F8F6F0]/60 px-6 py-10 sm:px-12 lg:col-span-7 lg:px-20">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <AlcoiviaLogo variant="dark" />
          </div>
          <Link
            href="/"
            className="ml-auto text-xs font-medium uppercase tracking-wider text-[#245B66] hover:underline"
          >
            Back to Website
          </Link>
        </div>

        <div className="mx-auto my-10 w-full max-w-md">
          <h1 className="font-display text-3xl font-light tracking-tight text-[#222B2D]">
            {title}
          </h1>
          <p className="mt-2 text-sm text-[#526062]">{subtitle}</p>

          <div className="mt-8">{children}</div>
        </div>

        <p className="text-center text-xs text-[#7A888A]">
          Protected by consent-first governance · Allchovine Industry Talent
          Networks
        </p>
      </div>
    </div>
  );
}
