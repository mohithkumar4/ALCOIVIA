import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { EmployerDashboardClient } from "@/components/dashboard/EmployerDashboardClient";
import { SchemaSetupNotice } from "@/components/dashboard/SchemaSetupNotice";
import type {
  Company,
  EmployerProfile,
  Job,
  DiscoverableCandidate,
  Shortlist,
  ContactRequest,
  Application,
  GuestApplication,
} from "@/types/database";

export const dynamic = "force-dynamic";

export default async function EmployerDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirectTo=/employer/dashboard");
  }

  const [
    { data: employerProfile, error: empError },
    { data: company },
    { data: jobs },
    { data: candidates },
    { data: shortlists },
    { data: requests },
  ] = await Promise.all([
    supabase
      .from("employer_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("companies")
      .select("*")
      .eq("owner_user_id", user.id)
      .maybeSingle(),
    supabase
      .from("jobs")
      .select("*")
      .eq("posted_by_user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase.rpc("get_discoverable_candidates"),
    supabase
      .from("shortlists")
      .select("*")
      .eq("owner_user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("contact_requests")
      .select("*")
      .eq("requester_user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  if (empError && (empError.code === "PGRST205" || empError.code === "42P01")) {
    return (
      <SchemaSetupNotice
        userEmail={user.email ?? ""}
        errorMessage={empError.message}
      />
    );
  }

  const jobIds = ((jobs as Job[]) ?? []).map((j) => j.id);
  let applications: (Application & {
    jobs?: Job;
    candidate_profiles?: {
      full_name: string;
      current_designation: string | null;
      city: string | null;
      industry_segment: string | null;
    } | null;
  })[] = [];

  let guestApplications: GuestApplication[] = [];

  if (jobIds.length > 0) {
    const [{ data: appRows }, { data: guestRows }] = await Promise.all([
      supabase
        .from("applications")
        .select("*, jobs(*), resume_files(*)")
        .in("job_id", jobIds)
        .order("created_at", { ascending: false }),
      supabase
        .from("guest_applications")
        .select("*, jobs(*)")
        .in("job_id", jobIds)
        .order("created_at", { ascending: false }),
    ]);

    guestApplications = (guestRows as GuestApplication[]) ?? [];

    const rawApps = (appRows as Application[]) ?? [];
    const applicantUserIds = Array.from(
      new Set(rawApps.map((a) => a.candidate_user_id))
    );

    const profileMap = new Map<
      string,
      {
        full_name: string;
        current_designation: string | null;
        city: string | null;
        industry_segment: string | null;
      }
    >();

    if (applicantUserIds.length > 0) {
      const { data: applicantProfiles } = await supabase
        .from("candidate_profiles")
        .select(
          "user_id, full_name, current_designation, city, industry_segment"
        )
        .in("user_id", applicantUserIds);

      for (const p of applicantProfiles ?? []) {
        profileMap.set(p.user_id, {
          full_name: p.full_name,
          current_designation: p.current_designation,
          city: p.city,
          industry_segment: p.industry_segment,
        });
      }
    }

    applications = rawApps.map((a) => ({
      ...a,
      candidate_profiles: profileMap.get(a.candidate_user_id) ?? null,
    }));
  }

  return (
    <EmployerDashboardClient
      userId={user.id}
      userEmail={user.email ?? ""}
      initialEmployerProfile={(employerProfile as EmployerProfile | null) ?? null}
      initialCompany={(company as Company | null) ?? null}
      initialJobs={(jobs as Job[]) ?? []}
      initialCandidates={(candidates as DiscoverableCandidate[]) ?? []}
      initialShortlists={(shortlists as Shortlist[]) ?? []}
      initialRequests={(requests as ContactRequest[]) ?? []}
      initialApplications={applications}
      initialGuestApplications={guestApplications}
    />
  );
}
