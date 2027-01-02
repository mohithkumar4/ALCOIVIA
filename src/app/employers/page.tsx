import React from "react";
import type { Metadata } from "next";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { AudienceLandingTemplate } from "@/components/shared/AudienceLandingTemplate";

export const metadata: Metadata = {
  title: "For Employers",
  description:
    "Discover verified Alcobev talent across India, publish specialised vacancies, shortlist candidates, and manage consent-backed outreach.",
};

export default function EmployersPage() {
  return (
    <PublicLayout>
      <AudienceLandingTemplate
        eyebrow="For Beverage Organisations"
        title="Find professionals who truly understand your industry."
        description="From national distillers and luxury importers to estate wineries and craft breweries—hire commercial, technical, regulatory, and brand leaders who know India's Alcobev market."
        primaryCta={{
          label: "Register as an Employer",
          href: "/register?role=employer",
        }}
        secondaryCta={{
          label: "Connect with Our Team",
          href: "/contact",
        }}
        image="/images/editorial-meeting.jpg"
        imageAlt="Indian beverage company executives collaborating"
        sectionTitle="Precision hiring across every route to market."
        sectionLead="Verify your organisation on Allchovine to publish vacancies, filter domain-qualified talent across segments and states, build structured shortlists, and request candidate consent."
        pillars={[
          {
            title: "Company Verification",
            description:
              "Build candidate confidence through a verified employer profile backed by governance checks.",
          },
          {
            title: "Targeted Vacancy Publishing",
            description:
              "Publish roles tailored by beverage category, functional discipline, experience band, and state.",
          },
          {
            title: "Consent-Gated Discovery",
            description:
              "Search authorised professionals, shortlist strong profiles, and request private contact access.",
          },
          {
            title: "Unified Pipeline Control",
            description:
              "Review incoming applications, manage shortlists, and track hiring requirements from one dashboard.",
          },
        ]}
        workflowTitle="How Employers Hire on Allchovine"
        workflowSteps={[
          {
            step: "01",
            title: "Verify Your Company",
            detail:
              "Register your beverage organisation and submit corporate verification details for approval.",
          },
          {
            step: "02",
            title: "Publish Mandates & Discover",
            detail:
              "Post open roles and explore professionals filtered by segment, channel expertise, and notice period.",
          },
          {
            step: "03",
            title: "Request Consent & Connect",
            detail:
              "Send structured contact permission requests and progress shortlisted leaders through interviews.",
          },
        ]}
      />
    </PublicLayout>
  );
}
