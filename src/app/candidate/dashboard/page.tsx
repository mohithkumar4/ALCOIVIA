import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CandidateDashboardClient } from "@/components/dashboard/CandidateDashboardClient";
import { SchemaSetupNotice } from "@/components/dashboard/SchemaSetupNotice";
import type {
  CandidateProfile,
  WorkExperience,
  ResumeFile,
  Application,
  ContactRequest,
  CandidateConsent,
  Job,
} from "@/types/database";

export const dynamic = "force-dynamic";

function buildFallbackCandidateProfile(
  userId: string,
  email: string,
  fullName: string
): CandidateProfile {
  const now = new Date().toISOString();
  return {
    id: userId,
    user_id: userId,
    full_name: fullName,
    email,
    mobile_number: null,
    city: null,
    state: null,
    current_designation: null,
    total_experience_years: null,
    functional_role: null,
    industry_segment: null,
    product_expertise: null,
    sales_channel_expertise: [],
    education: null,
    current_ctc_lpa: null,
    expected_ctc_lpa: null,
    notice_period: null,
    employment_status: null,
    preferred_locations: [],
    relocation_preference: null,
    headline: null,
    summary: null,
    profile_visibility: "consent_only",
    recruitment_comm_consent: true,
    info_sharing_consent: false,
    onboarding_completed: false,
    created_at: now,
    updated_at: now,
  };
}

export default async function CandidateDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirectTo=/candidate/dashboard");
  }

  const { data: initialRow, error: fetchError } = await supabase
    .from("candidate_profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  let candidateProfile = initialRow;

  if (
    fetchError &&
    (fetchError.code === "PGRST205" || fetchError.code === "42P01")
  ) {
    return (
      <SchemaSetupNotice
        userEmail={user.email ?? ""}
        errorMessage={fetchError.message}
      />
    );
  }

  // Ensure baseline record exists (e.g. if signed up before trigger/migrations)
  if (!candidateProfile) {
    await supabase.from("profiles").upsert(
      {
        id: user.id,
        email: user.email || "",
        full_name: (user.user_metadata?.full_name as string) || "",
        active_role: "candidate",
      },
      { onConflict: "id", ignoreDuplicates: true }
    );

    const { data: created, error: createErr } = await supabase
      .from("candidate_profiles")
      .upsert(
        {
          user_id: user.id,
          full_name: (user.user_metadata?.full_name as string) || "",
          email: user.email || "",
        },
        { onConflict: "user_id" }
      )
      .select("*")
      .maybeSingle();

    if (
      createErr &&
      (createErr.code === "PGRST205" || createErr.code === "42P01")
    ) {
      return (
        <SchemaSetupNotice
          userEmail={user.email ?? ""}
          errorMessage={createErr.message}
        />
      );
    }

    candidateProfile = created;
  }

  const safeProfile: CandidateProfile =
    (candidateProfile as CandidateProfile | null) ??
    buildFallbackCandidateProfile(
      user.id,
      user.email ?? "",
      (user.user_metadata?.full_name as string) || ""
    );

  const [
    { data: experiences },
    { data: skills },
    { data: resumes },
    { data: applications },
    { data: savedJobs },
    { data: contactRequests },
    { data: consents },
    { count: unreadCount },
    { data: openJobs },
  ] = await Promise.all([
    supabase
      .from("work_experience")
      .select("*")
      .eq("candidate_user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("candidate_skills")
      .select("id, skill_name, proficiency")
      .eq("candidate_user_id", user.id),
    supabase
      .from("resume_files")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("applications")
      .select("*, jobs(*), resume_files(*)")
      .eq("candidate_user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("saved_jobs")
      .select("id, job_id, created_at, jobs(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("contact_requests")
      .select("*")
      .eq("candidate_user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("candidate_consents")
      .select("*")
      .eq("candidate_user_id", user.id),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("is_read", false),
    supabase
      .from("jobs")
      .select("*")
      .eq("status", "open")
      .order("is_featured", { ascending: false })
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false }),
  ]);

  return (
    <CandidateDashboardClient
      userId={user.id}
      userEmail={user.email ?? ""}
      initialProfile={safeProfile}
      initialExperience={(experiences as WorkExperience[]) ?? []}
      initialSkills={
        (skills as {
          id: string;
          skill_name: string;
          proficiency: string | null;
        }[]) ?? []
      }
      initialResumes={(resumes as ResumeFile[]) ?? []}
      initialApplications={(applications as Application[]) ?? []}
      initialSavedJobs={
        (savedJobs as unknown as {
          id: string;
          job_id: string;
          created_at: string;
          jobs?: Job | null;
        }[]) ?? []
      }
      initialContactRequests={(contactRequests as ContactRequest[]) ?? []}
      initialConsents={(consents as CandidateConsent[]) ?? []}
      initialOpenJobs={(openJobs as Job[]) ?? []}
      unreadNotifications={unreadCount ?? 0}
    />
  );
}
