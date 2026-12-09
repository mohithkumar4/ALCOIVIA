import React from "react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { HeroSection } from "@/components/home/HeroSection";
import {
  IntroductionSection,
  IndustryCoverageSection,
} from "@/components/home/IntroAndCategories";
import {
  NetworkCommunitiesSection,
  EditorialShowcaseSection,
} from "@/components/home/NetworkAndEditorial";
import {
  HowItWorksSection,
  FeaturedOpportunitiesSection,
  TrustAndPrivacySection,
  FinalCtaSection,
} from "@/components/home/ProcessOpportunitiesTrustCta";
import { getPublishedJobs } from "@/lib/services/jobs";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { jobs } = await getPublishedJobs({ limit: 6 });

  return (
    <PublicLayout transparentHero>
      <HeroSection />
      <IntroductionSection />
      <IndustryCoverageSection />
      <NetworkCommunitiesSection />
      <EditorialShowcaseSection />
      <HowItWorksSection />
      <FeaturedOpportunitiesSection jobs={jobs} />
      <TrustAndPrivacySection />
      <FinalCtaSection />
    </PublicLayout>
  );
}
