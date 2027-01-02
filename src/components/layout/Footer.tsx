import React from "react";
import Link from "next/link";
import { ArrowRight, Mail, MapPin } from "lucide-react";
import { AlcoiviaLogo } from "./AlcoiviaLogo";

const FOOTER_COLUMNS = [
  {
    title: "Network",
    links: [
      { label: "About Allchovine", href: "/about" },
      { label: "Industry Coverage", href: "/industry" },
      { label: "For Candidates", href: "/candidates" },
      { label: "For Employers", href: "/employers" },
      { label: "Recruitment Partners", href: "/partners" },
    ],
  },
  {
    title: "Opportunities & Support",
    links: [
      { label: "Explore Opportunities", href: "/jobs" },
      { label: "Join the Network", href: "/register" },
      { label: "Member Login", href: "/login" },
      { label: "Contact Our Team", href: "/contact" },
    ],
  },
  {
    title: "Trust & Governance",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms and Conditions", href: "/terms" },
    ],
  },
];

export function Footer({
  isCandidateSession = false,
}: {
  isCandidateSession?: boolean;
}) {
  return (
    <footer className="bg-[#245B66] text-white">
      <div className="mx-auto max-w-7xl px-6 py-16 sm:px-8 lg:py-20">
        {/* Top Row inspired by editorial teal footer */}
        <div className="flex flex-col justify-between gap-10 border-b border-white/15 pb-12 lg:flex-row lg:items-center">
          <div className="max-w-md space-y-4">
            <AlcoiviaLogo
              variant="light"
              showTagline
              href={isCandidateSession ? "/candidate/dashboard" : "/"}
            />
            <p className="text-sm leading-relaxed text-white/80">
              India&apos;s dedicated talent network connecting Alcoholic Beverages
              professionals, beverage employers, and specialist recruitment
              partners through consent-first engagement.
            </p>
          </div>

          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="text-left sm:text-right">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#F0EFF8]/80">
                Pan-India Industry Desk
              </p>
              <p className="mt-1 text-sm text-white/90">
                Mumbai · Bengaluru · Delhi NCR · Nashik · Goa
              </p>
            </div>
            {isCandidateSession ? (
              <Link
                href="/candidate/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-[#222B2D] shadow-sm transition-all hover:bg-[#F8F6F0]"
              >
                Candidate Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-[#222B2D] shadow-sm transition-all hover:bg-[#F8F6F0]"
              >
                Connect With Us
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>

        {/* Links Grid */}
        {!isCandidateSession && (
          <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title} className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B69B70]">
                {col.title}
              </h3>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-white/80 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Direct Contact & Social */}
          <div className="space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#B69B70]">
              Connect
            </h3>
            <div className="space-y-3 text-sm text-white/80">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B69B70]" />
                <span>Pan-India Alcobev Talent Ecosystem</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#B69B70]" />
                <Link
                  href="/contact"
                  className="transition-colors hover:text-white"
                >
                  hello@alcoivia.com
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://www.linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Allchovine on LinkedIn"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 text-white/85 transition-colors hover:bg-white hover:text-[#245B66]"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
        )}

        {/* Bottom Copyright Bar */}
        <div className="flex flex-col items-start justify-between gap-4 border-t border-white/15 pt-8 text-xs text-white/65 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} Allchovine Industry Talent Networks. All
            rights reserved.
          </p>
          <p>
            Exclusively serving India&apos;s Alcoholic Beverages &amp; Hospitality
            Leadership Ecosystem.
          </p>
        </div>
      </div>
    </footer>
  );
}
