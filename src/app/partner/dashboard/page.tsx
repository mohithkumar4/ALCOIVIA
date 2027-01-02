import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PartnerDashboardClient } from "@/components/dashboard/PartnerDashboardClient";
import { SchemaSetupNotice } from "@/components/dashboard/SchemaSetupNotice";
import type {
  PartnerProfile,
  HiringMandate,
  DiscoverableCandidate,
  Shortlist,
  ContactRequest,
  Job,
  GuestApplication,
} from "@/types/database";

export const dynamic = "force-dynamic";

function buildFallbackPartnerProfile(
  userId: string,
  fullName: string
): PartnerProfile {
  const now = new Date().toISOString();
  return {
    id: userId,
    user_id: userId,
    consultancy_name: fullName || "Partner Consultancy",
    slug: `partner-${userId.replace(/-/g, "")}`,
    city: null,
    state: null,
    website: null,
    specialization_segments: [],
    years_in_operation: null,
    team_size: null,
    registration_number: null,
    bio: null,
    verification_status: "pending",
    verified_at: null,
    created_at: now,
    updated_at: now,
  };
}

export default async function PartnerDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirectTo=/partner/dashboard");
  }

  const { data: initialRow, error: fetchError } = await supabase
    .from("partner_profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  let partnerProfile = initialRow;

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

  if (!partnerProfile) {
    const { data: created, error: createErr } = await supabase
      .from("partner_profiles")
      .upsert(
        {
          user_id: user.id,
          consultancy_name:
            (user.user_metadata?.full_name as string) || "Partner Consultancy",
          slug: `partner-${user.id.replace(/-/g, "")}`,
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

    partnerProfile = created;
  }

  const safePartner: PartnerProfile =
    (partnerProfile as PartnerProfile | null) ??
    buildFallbackPartnerProfile(
      user.id,
      (user.user_metadata?.full_name as string) || ""
    );

  const [
    { data: mandates },
    { data: candidates },
    { data: shortlists },
    { data: requests },
    { data: jobs },
  ] = await Promise.all([
    supabase
      .from("hiring_mandates")
      .select("*")
      .eq("partner_user_id", user.id)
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
    supabase
      .from("jobs")
      .select("*")
      .eq("posted_by_user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  const partnerJobs = (jobs as Job[]) ?? [];
  const jobIds = partnerJobs.map((j) => j.id);
  let guestApplications: GuestApplication[] = [];

  if (jobIds.length > 0) {
    const { data: guestRows } = await supabase
      .from("guest_applications")
      .select("*, jobs(*)")
      .in("job_id", jobIds)
      .order("created_at", { ascending: false });
    guestApplications = (guestRows as GuestApplication[]) ?? [];
  }

  return (
    <PartnerDashboardClient
      userId={user.id}
      userEmail={user.email ?? ""}
      initialPartner={safePartner}
      initialMandates={(mandates as HiringMandate[]) ?? []}
      initialCandidates={(candidates as DiscoverableCandidate[]) ?? []}
      initialShortlists={(shortlists as Shortlist[]) ?? []}
      initialRequests={(requests as ContactRequest[]) ?? []}
      initialJobs={partnerJobs}
      initialGuestApplications={guestApplications}
    />
  );
}
