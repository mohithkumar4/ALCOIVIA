import React from "react";
import type { Metadata } from "next";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { AudienceLandingTemplate } from "@/components/shared/AudienceLandingTemplate";

export const metadata: Metadata = {
  title: "For Candidates",
  description:
    "Build your confidential Alcobev professional identity, upload your resume securely, and control who accesses your information.",
};

export default function CandidatesPage() {
  return (
    <PublicLayout>
      <AudienceLandingTemplate
        eyebrow="For Alcobev Professionals"
        title="Build your professional identity within India's Alcobev industry."
        description="Whether you lead state sales, master blend in a heritage distillery, run craft taprooms, or manage HoReCa key accounts—ALCOIVIA keeps your career profile structured and firmly under your consent."
        primaryCta={{
          label: "Join as a Candidate",
          href: "/register?role=candidate",
        }}
        secondaryCta={{ label: "Browse Open Roles", href: "/jobs" }}
        image="/images/editorial-hospitality.jpg"
        imageAlt="Hospitality and beverage craft professional"
        sectionTitle="Confidentiality meets industry-specific visibility."
        sectionLead="Unlike public job boards where resumes circulate uncontrollably, ALCOIVIA structures your Alcobev experience around segments, channels, and products while protecting your contact details."
        pillars={[
          {
            title: "Structured Industry Profile",
            description:
              "Showcase Spirits, Wine, Craft Beer, or No-Lo track record across GT, MT, HoReCa, CSD, and Travel Retail.",
          },
          {
            title: "Private Resume Vault",
            description:
              "Upload resumes and certifications into encrypted private buckets never indexed by search engines.",
          },
          {
            title: "Explicit Consent Gates",
            description:
              "Review employer or partner contact requests before your name, number, or resume is shared.",
          },
          {
            title: "Direct Role Applications",
            description:
              "Apply to curated pan-India Alcobev mandates and track every application status in real time.",
          },
        ]}
        workflowTitle="Your Candidate Journey on ALCOIVIA"
        workflowSteps={[
          {
            step: "01",
            title: "Complete Guided Onboarding",
            detail:
              "Set up your personal, functional, compensation, location, and privacy preferences in minutes.",
          },
          {
            step: "02",
            title: "Set Your Visibility",
            detail:
              "Remain private, appear in anonymised discovery, or engage purely on a consent-request basis.",
          },
          {
            step: "03",
            title: "Approve Introductions",
            detail:
              "Receive transparent contact requests from verified employers and partners—accept or decline with one click.",
          },
        ]}
      />
    </PublicLayout>
  );
}
