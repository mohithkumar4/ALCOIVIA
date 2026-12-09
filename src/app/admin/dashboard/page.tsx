import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminDashboardClient } from "@/components/dashboard/AdminDashboardClient";
import type {
  Profile,
  CandidateProfile,
  Company,
  PartnerProfile,
  Job,
  Application,
  ContactRequest,
  CandidateConsent,
  AuditLog,
} from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirectTo=/admin/dashboard");
  }

  // Strictly verify admin role from authoritative user_roles table
  const { data: adminRole } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .eq("role", "admin")
    .maybeSingle();

  if (!adminRole) {
    redirect("/");
  }

  const [
    { data: profiles },
    { data: candidates },
    { data: companies },
    { data: partners },
    { data: jobs },
    { data: applications },
    { data: contactRequests },
    { data: consents },
    { data: auditLogs },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("candidate_profiles")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("companies")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("partner_profiles")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("jobs").select("*").order("created_at", { ascending: false }),
    supabase
      .from("applications")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("contact_requests")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("candidate_consents").select("*"),
    supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);

  return (
    <AdminDashboardClient
      adminUserId={user.id}
      adminEmail={user.email ?? ""}
      initialProfiles={(profiles as Profile[]) ?? []}
      initialCandidates={(candidates as CandidateProfile[]) ?? []}
      initialCompanies={(companies as Company[]) ?? []}
      initialPartners={(partners as PartnerProfile[]) ?? []}
      initialJobs={(jobs as Job[]) ?? []}
      initialApplications={(applications as Application[]) ?? []}
      initialContactRequests={(contactRequests as ContactRequest[]) ?? []}
      initialConsents={(consents as CandidateConsent[]) ?? []}
      initialAuditLogs={(auditLogs as AuditLog[]) ?? []}
    />
  );
}
