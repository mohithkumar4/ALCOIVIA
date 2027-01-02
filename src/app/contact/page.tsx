import React from "react";
import type { Metadata } from "next";
import { Mail, MapPin, ShieldCheck } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { EditorialPageHeader } from "@/components/shared/EditorialPageHeader";
import { ContactForm } from "@/components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Connect with the Allchovine Industry Talent Networks team regarding hiring mandates, partner onboarding, or candidate support.",
};

export default function ContactPage() {
  return (
    <PublicLayout>
      <EditorialPageHeader
        eyebrow="Contact Allchovine"
        title="Connect with our Pan-India industry team."
        description="Whether you are scaling a leadership team, partnering as a specialist recruiter, or exploring career transitions across Indian Alcobev—we are here to help."
        bgTone="ivory"
      />

      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-6 sm:px-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <h2 className="font-display text-2xl font-light text-[#222B2D]">
              Direct Channels
            </h2>
            <p className="text-sm leading-relaxed text-[#526062]">
              We work across India&apos;s beverage corridors—supporting spirits
              producers, wine estates, craft breweries, importers, and
              hospitality leaders.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3.5 rounded-2xl border border-[#E5E8E7] p-5">
                <Mail className="mt-0.5 h-5 w-5 text-[#245B66]" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#B69B70]">
                    Email Desk
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#222B2D]">
                    hello@alcoivia.com
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl border border-[#E5E8E7] p-5">
                <MapPin className="mt-0.5 h-5 w-5 text-[#245B66]" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#B69B70]">
                    Coverage
                  </p>
                  <p className="mt-1 text-sm text-[#4C5A5C]">
                    Mumbai · Bengaluru · Delhi NCR · Pune · Nashik · Goa ·
                    Hyderabad · Kolkata
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 rounded-2xl border border-[#E5E8E7] bg-[#F0EFF8]/60 p-5">
                <ShieldCheck className="mt-0.5 h-5 w-5 text-[#245B66]" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#245B66]">
                    Confidentiality Guarantee
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#4C5A5C]">
                    All employer mandates and candidate inquiries are handled
                    under strict discretion.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
