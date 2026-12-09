import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { EmployerDashboardClient } from "@/components/dashboard/EmployerDashboardClient";
import { SchemaSetupNotice } from "@/components/dashboard/SchemaSetupNotice";
import type {
  Company,
  EmployerProfile,
  Job,
  CandidateProfile,
  Shortlist,
  ContactRequest,
  Application,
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
    supabase
      .from("candidate_profiles")
      .select("*")
      .in("profile_visibility", ["network_anonymized", "consent_only"]),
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
  let applications: (Application & { jobs?: Job })[] = [];

  if (jobIds.length > 0) {
    const { data: appRows } = await supabase
      .from("applications")
      .select("*, jobs(*)")
      .in("job_id", jobIds)
      .order("created_at", { ascending: false });
    applications = (appRows as (Application & { jobs?: Job })[]) ?? [];
  }

  return (
    <EmployerDashboardClient
      userId={user.id}
      userEmail={user.email ?? ""}
      initialEmployerProfile={(employerProfile as EmployerProfile | null) ?? null}
      initialCompany={(company as Company | null) ?? null}
      initialJobs={(jobs as Job[]) ?? []}
      initialCandidates={(candidates as CandidateProfile[]) ?? []}
      initialShortlists={(shortlists as Shortlist[]) ?? []}
      initialRequests={(requests as ContactRequest[]) ?? []}
      initialApplications={applications}
    />
  );
}
