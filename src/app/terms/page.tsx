import React from "react";
import type { Metadata } from "next";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { EditorialPageHeader } from "@/components/shared/EditorialPageHeader";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description:
    "Terms governing membership and participation across Allchovine Industry Talent Networks.",
};

export default function TermsPage() {
  return (
    <PublicLayout>
      <EditorialPageHeader
        eyebrow="Legal & Membership"
        title="Terms and Conditions"
        description="Guidelines governing candidates, verified employers, and recruitment partners participating in the Allchovine network."
      />

      <section className="bg-white py-16">
        <div className="mx-auto max-w-4xl space-y-8 px-6 text-sm leading-relaxed text-[#4C5A5C] sm:px-8">
          <div>
            <h2 className="font-display text-2xl font-light text-[#222B2D]">
              1. Membership Eligibility &amp; Accuracy
            </h2>
            <p className="mt-3">
              Allchovine serves professionals, organisations, and recruitment
              consultancies operating legitimately within India&apos;s Alcoholic
              Beverages and allied hospitality sectors. Members agree to provide
              accurate career, corporate, and consultancy credentials.
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl font-light text-[#222B2D]">
              2. Verification &amp; Authorised Access
            </h2>
            <p className="mt-3">
              Employer and recruitment partner discovery privileges are subject to
              organisational verification. Scraping, bulk harvesting, or
              unauthorised redistribution of candidate details is strictly
              prohibited.
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl font-light text-[#222B2D]">
              3. Respect for Candidate Consent
            </h2>
            <p className="mt-3">
              Employers and partners must honour candidate contact approval
              decisions and refrain from contacting candidates outside approved
              channels when permission is declined or withdrawn.
            </p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
