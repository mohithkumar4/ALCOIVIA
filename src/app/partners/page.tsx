import React from "react";
import type { Metadata } from "next";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { AudienceLandingTemplate } from "@/components/shared/AudienceLandingTemplate";

export const metadata: Metadata = {
  title: "Recruitment Partners",
  description:
    "Partner with Allchovine to manage specialised Alcobev hiring mandates, discover authorised talent, and coordinate client shortlists.",
};

export default function PartnersPage() {
  return (
    <PublicLayout>
      <AudienceLandingTemplate
        eyebrow="For Recruitment Partners"
        title="Connect your recruitment expertise with specialised Alcobev talent."
        description="Allchovine empowers boutique executive search firms and industry staffing partners with structured mandate tracking, authorised candidate discovery, and verifiable consent workflows."
        primaryCta={{
          label: "Become a Partner",
          href: "/register?role=partner",
        }}
        secondaryCta={{
          label: "Speak with Partner Desk",
          href: "/contact",
        }}
        image="/images/category-imported.jpg"
        imageAlt="Refined hospitality and spirits environment"
        sectionTitle="Built to respect specialist search relationships."
        sectionLead="Showcase your consultancy credentials, manage client mandates cleanly, and collaborate on a platform that honours candidate consent and auditability."
        pillars={[
          {
            title: "Consultancy Verification",
            description:
              "Establish credibility across India's top beverage houses with a verified partner profile.",
          },
          {
            title: "Mandate Management",
            description:
              "Submit, organise, and track active hiring mandates across client accounts and regions.",
          },
          {
            title: "Authorised Discovery",
            description:
              "Discover consent-eligible Alcobev specialists and build structured client shortlists.",
          },
          {
            title: "Auditable Outreach",
            description:
              "Every candidate introduction request carries clear client context and recorded approval.",
          },
        ]}
        workflowTitle="Partner Workflow on Allchovine"
        workflowSteps={[
          {
            step: "01",
            title: "Register Your Consultancy",
            detail:
              "Create your recruitment partner profile detailing segment specialisations and track record.",
          },
          {
            step: "02",
            title: "Log Client Mandates",
            detail:
              "Track open assignments by client organisation, location, role, and experience requirements.",
          },
          {
            step: "03",
            title: "Shortlist with Consent",
            detail:
              "Request candidate permission transparently and manage active shortlists through placement.",
          },
        ]}
      />
    </PublicLayout>
  );
}
