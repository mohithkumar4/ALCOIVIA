import React from "react";
import type { Metadata } from "next";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { EditorialPageHeader } from "@/components/shared/EditorialPageHeader";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Allchovine protects candidate confidentiality, private resumes, and consent-driven talent discovery.",
};

export default function PrivacyPage() {
  return (
    <PublicLayout>
      <EditorialPageHeader
        eyebrow="Trust & Governance"
        title="Privacy Policy"
        description="Allchovine is built on consent-first confidentiality for professionals and organisations across India's Alcoholic Beverages industry."
      />

      <section className="bg-white py-16">
        <div className="mx-auto max-w-4xl space-y-8 px-6 text-sm leading-relaxed text-[#4C5A5C] sm:px-8">
          <div>
            <h2 className="font-display text-2xl font-light text-[#222B2D]">
              1. Consent-First Candidate Identity
            </h2>
            <p className="mt-3">
              Candidate profiles are never publicly indexed. Professionals decide
              whether their profile remains completely private, visible in
              anonymised form to verified employers and partners, or accessible
              solely on explicit per-request consent.
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl font-light text-[#222B2D]">
              2. Private Document Storage &amp; Signed Access
            </h2>
            <p className="mt-3">
              Resumes and supporting certificates are stored in private,
              non-public storage buckets. Documents are never served via open
              public URLs; authorised access uses short-lived signed URLs after
              consent verification and is logged in access audit trails.
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl font-light text-[#222B2D]">
              3. Withdrawal of Consent
            </h2>
            <p className="mt-3">
              Candidates may withdraw recruitment communication consent or
              information-sharing consent at any time from their Candidate
              Dashboard privacy controls.
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl font-light text-[#222B2D]">
              4. Future AI &amp; Automation Transparency
            </h2>
            <p className="mt-3">
              Any optional AI-assisted screening or matching capability on
              Allchovine operates with explicit candidate opt-in, clear AI
              identification, and human recruiter review—AI never automatically
              rejects candidates.
            </p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
