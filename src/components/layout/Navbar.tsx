"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowRight, UserCheck } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { AlcoiviaLogo } from "./AlcoiviaLogo";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "About", href: "/about" },
  { label: "Industry", href: "/industry" },
  { label: "Candidates", href: "/candidates" },
  { label: "Employers", href: "/employers" },
  { label: "Recruitment Partners", href: "/partners" },
  { label: "Careers / Jobs", href: "/jobs" },
];

interface NavbarProps {
  transparentHero?: boolean;
  dashboardHref?: string | null;
  isCandidateSession?: boolean;
}

export function Navbar({
  transparentHero = false,
  dashboardHref = null,
  isCandidateSession = false,
}: NavbarProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isTransparent = transparentHero && !scrolled && !mobileOpen;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        isTransparent
          ? "bg-gradient-to-b from-[#16282C]/55 to-transparent py-5"
          : "bg-white/95 backdrop-blur-md border-b border-[#E5E8E7] py-3.5 shadow-[0_2px_20px_rgba(34,43,45,0.05)]"
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
        <AlcoiviaLogo
          variant={isTransparent ? "light" : "dark"}
          href={isCandidateSession ? "/candidate/dashboard" : "/"}
        />

        {/* Desktop Centre Nav */}
        {!isCandidateSession && (
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 lg:flex"
          >
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname?.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "text-[13.5px] font-medium tracking-wide transition-colors",
                    isTransparent
                      ? active
                        ? "text-white underline underline-offset-8 decoration-[#B69B70]"
                        : "text-white/88 hover:text-white"
                      : active
                      ? "text-[#245B66] font-semibold"
                      : "text-[#4C5A5C] hover:text-[#245B66]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Desktop Right Actions */}
        <div className="hidden items-center gap-4 lg:flex">
          {dashboardHref ? (
            <Link
              href={dashboardHref}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-5 py-2 text-[13px] font-medium transition-all",
                isTransparent
                  ? "bg-white text-[#222B2D] hover:bg-[#F8F6F0]"
                  : "bg-[#245B66] text-white hover:bg-[#1C4952]"
              )}
            >
              <UserCheck className="h-3.5 w-3.5" />
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className={cn(
                  "text-[13.5px] font-medium transition-colors px-2 py-1",
                  isTransparent
                    ? "text-white/90 hover:text-white"
                    : "text-[#222B2D] hover:text-[#245B66]"
                )}
              >
                Login
              </Link>
              <Link
                href="/register"
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-5 py-2 text-[13px] font-medium transition-all shadow-sm",
                  isTransparent
                    ? "bg-white text-[#222B2D] hover:bg-[#F8F6F0]"
                    : "bg-[#245B66] text-white hover:bg-[#1C4952]"
                )}
              >
                Join Network
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className={cn(
            "inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors lg:hidden",
            isTransparent
              ? "text-white hover:bg-white/15"
              : "text-[#222B2D] hover:bg-[#F0EFF8]"
          )}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-[#E5E8E7] bg-white lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-1 px-6 py-6">
              {!isCandidateSession &&
                NAV_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "rounded-xl px-4 py-3 text-[15px] font-medium transition-colors",
                      pathname === item.href
                        ? "bg-[#F0EFF8] text-[#245B66]"
                        : "text-[#222B2D] hover:bg-[#F8F6F0]"
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              <div className="mt-4 flex flex-col gap-3 border-t border-[#E5E8E7] pt-5">
                {dashboardHref ? (
                  <Link
                    href={dashboardHref}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#245B66] px-6 py-3 text-sm font-medium text-white"
                  >
                    Go to Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="inline-flex items-center justify-center rounded-full border border-[#245B66]/25 px-6 py-2.5 text-sm font-medium text-[#245B66]"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#245B66] px-6 py-3 text-sm font-medium text-white"
                    >
                      Join Network
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
