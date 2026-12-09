import React from "react";
import Link from "next/link";
import { MapPin, Briefcase, Clock, Building2, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import type { Job } from "@/types/database";

interface JobCardProps {
  job: Job;
}

export function JobCard({ job }: JobCardProps) {
  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-[#E5E8E7] bg-white p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#397B86]/40 hover:shadow-[0_14px_36px_rgba(36,91,102,0.08)]">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="lavender">{job.industry_segment}</Badge>
          <span className="text-xs text-[#6B797B]">
            Posted {formatDate(job.published_at || job.created_at)}
          </span>
        </div>

        <h3 className="mt-4 font-display text-xl font-medium tracking-tight text-[#222B2D] transition-colors group-hover:text-[#245B66]">
          <Link href={`/jobs/${job.slug}`}>{job.title}</Link>
        </h3>

        <div className="mt-2 flex items-center gap-2 text-sm font-medium text-[#397B86]">
          <Building2 className="h-4 w-4 shrink-0" />
          <span>{job.company_name}</span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-2.5 text-[13px] text-[#4C5A5C] sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#B69B70]" />
            <span>{job.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <Briefcase className="h-3.5 w-3.5 shrink-0 text-[#B69B70]" />
            <span>{job.experience_required}</span>
          </div>
          <div className="flex items-center gap-2 sm:col-span-2">
            <Clock className="h-3.5 w-3.5 shrink-0 text-[#B69B70]" />
            <span>{job.employment_type}</span>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#F0F2F2] pt-5">
        <Link
          href={`/jobs/${job.slug}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#245B66]/25 px-4 py-2 text-xs font-medium text-[#245B66] transition-colors hover:bg-[#245B66]/5"
        >
          View Opportunity
        </Link>
        <Link
          href={`/jobs/${job.slug}?apply=true`}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#245B66] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1C4952]"
        >
          Apply
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
