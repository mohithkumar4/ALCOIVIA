import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  MapPin,
  Briefcase,
  Clock,
  Calendar,
  IndianRupee,
} from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { Badge } from "@/components/ui/badge";
import { ApplyOpportunityBox } from "@/components/jobs/ApplyOpportunityBox";
import { getPublishedJobBySlug } from "@/lib/services/jobs";
import { getCurrentUserContext } from "@/lib/services/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const job = await getPublishedJobBySlug(slug);

  if (!job) {
    notFound();
  }

  const sessionUser = await getCurrentUserContext();
  let alreadyApplied = false;

  if (sessionUser) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("applications")
      .select("id")
      .eq("job_id", job.id)
      .eq("candidate_user_id", sessionUser.id)
      .maybeSingle();
    alreadyApplied = Boolean(data);
  }

  return (
    <PublicLayout>
      <section className="bg-[#F0EFF8] pb-14 pt-32 sm:pt-36">
        <div className="mx-auto max-w-4xl px-6 sm:px-8">
          <Link
            href="/jobs"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#245B66] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to All Opportunities
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Badge variant="default">{job.industry_segment}</Badge>
            {job.functional_role && (
              <Badge variant="ivory">{job.functional_role}</Badge>
            )}
          </div>

          <h1 className="mt-4 font-display text-3xl font-light tracking-tight text-[#222B2D] sm:text-5xl">
            {job.title}
          </h1>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-[#4C5A5C]">
            <span className="inline-flex items-center gap-2 font-medium text-[#245B66]">
              <Building2 className="h-4 w-4" />
              {job.company_name}
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 text-[#B69B70]" />
              {job.location}
            </span>
            <span className="inline-flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-[#B69B70]" />
              {job.experience_required}
            </span>
            <span className="inline-flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#B69B70]" />
              {job.employment_type}
            </span>
            {job.compensation_range && (
              <span className="inline-flex items-center gap-2">
                <IndianRupee className="h-4 w-4 text-[#B69B70]" />
                {job.compensation_range}
              </span>
            )}
            <span className="inline-flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#B69B70]" />
              Posted {formatDate(job.published_at || job.created_at)}
            </span>
          </div>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-4xl space-y-10 px-6 sm:px-8">
          <div className="prose max-w-none space-y-6 text-[#384547]">
            <div>
              <h2 className="font-display text-2xl font-light text-[#222B2D]">
                Role Overview
              </h2>
              <p className="mt-3 whitespace-pre-line text-base leading-relaxed">
                {job.description}
              </p>
            </div>

            {job.responsibilities && job.responsibilities.length > 0 && (
              <div>
                <h2 className="font-display text-2xl font-light text-[#222B2D]">
                  Key Responsibilities
                </h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-base">
                  {job.responsibilities.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {job.requirements && job.requirements.length > 0 && (
              <div>
                <h2 className="font-display text-2xl font-light text-[#222B2D]">
                  Capabilities &amp; Experience
                </h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-base">
                  {job.requirements.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <ApplyOpportunityBox
            jobId={job.id}
            jobTitle={job.title}
            jobSlug={job.slug}
            isLoggedIn={Boolean(sessionUser)}
            userRole={sessionUser?.profile?.active_role ?? null}
            alreadyApplied={alreadyApplied}
          />
        </div>
      </section>
    </PublicLayout>
  );
}
