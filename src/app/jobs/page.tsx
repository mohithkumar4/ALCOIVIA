import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Briefcase, ArrowRight } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { EditorialPageHeader } from "@/components/shared/EditorialPageHeader";
import { JobsFilterBar } from "@/components/jobs/JobsFilterBar";
import { JobCard } from "@/components/shared/JobCard";
import { getPublishedJobs } from "@/lib/services/jobs";

export const metadata: Metadata = {
  title: "Opportunities & Careers",
  description:
    "Explore verified career opportunities across Spirits, Wine, Beer, Craft Brewing, and No-Lo Beverages in India.",
};

export const dynamic = "force-dynamic";

interface JobsPageProps {
  searchParams: Promise<{
    q?: string;
    segment?: string;
    location?: string;
    type?: string;
  }>;
}

export default async function JobsPage({ searchParams }: JobsPageProps) {
  const params = await searchParams;
  const { jobs } = await getPublishedJobs({
    query: params.q,
    segment: params.segment,
    location: params.location,
    employmentType: params.type,
  });

  return (
    <PublicLayout>
      <EditorialPageHeader
        eyebrow="Careers & Mandates"
        title="Opportunities across India's Alcobev industry."
        description="Every listing on ALCOIVIA is published directly by verified employers or authorised recruitment partners."
        bgTone="ivory"
      />

      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <JobsFilterBar
            initialQuery={params.q ?? ""}
            initialSegment={params.segment ?? "all"}
            initialLocation={params.location ?? "all"}
            initialType={params.type ?? "all"}
          />

          <div className="mt-10">
            <div className="mb-6 flex items-center justify-between text-sm text-[#526062]">
              <span>
                Showing <strong className="text-[#222B2D]">{jobs.length}</strong>{" "}
                active {jobs.length === 1 ? "opportunity" : "opportunities"}
              </span>
            </div>

            {jobs.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {jobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-[#C7D1D3] bg-[#F8F6F0]/50 p-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F0EFF8] text-[#245B66]">
                  <Briefcase className="h-6 w-6" />
                </div>
                <h2 className="mt-5 font-display text-2xl font-light text-[#222B2D]">
                  No active mandates match right now.
                </h2>
                <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#526062]">
                  ALCOIVIA never populates fabricated vacancies. Create your
                  candidate profile to be notified when relevant roles go live,
                  or publish a mandate if you are hiring.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                  <Link
                    href="/register?role=candidate"
                    className="inline-flex items-center gap-2 rounded-full bg-[#245B66] px-6 py-3 text-xs font-medium uppercase tracking-wider text-white hover:bg-[#1C4952]"
                  >
                    Create Candidate Profile
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/register?role=employer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#245B66]/30 bg-white px-6 py-3 text-xs font-medium uppercase tracking-wider text-[#245B66] hover:bg-[#245B66]/5"
                  >
                    Post a Vacancy
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
