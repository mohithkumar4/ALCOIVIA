"use client";

import React, { useState } from "react";
import {
  LayoutDashboard,
  ShieldCheck,
  Users,
  Building2,
  Briefcase,
  FileSearch,
  Activity,
  CheckCircle2,
  XCircle,
  Star,
} from "lucide-react";
import {
  DashboardShell,
  type DashboardTabItem,
} from "@/components/dashboard/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils";
import type {
  Profile,
  CandidateProfile,
  Company,
  PartnerProfile,
  Job,
  Application,
  ContactRequest,
  AuditLog,
  CandidateConsent,
} from "@/types/database";

interface AdminDashboardClientProps {
  adminUserId: string;
  adminEmail: string;
  initialProfiles: Profile[];
  initialCandidates: CandidateProfile[];
  initialCompanies: Company[];
  initialPartners: PartnerProfile[];
  initialJobs: Job[];
  initialApplications: Application[];
  initialContactRequests: ContactRequest[];
  initialConsents: CandidateConsent[];
  initialAuditLogs: AuditLog[];
}

export function AdminDashboardClient({
  adminUserId,
  adminEmail,
  initialProfiles,
  initialCandidates,
  initialCompanies,
  initialPartners,
  initialJobs,
  initialApplications,
  initialContactRequests,
  initialConsents,
  initialAuditLogs,
}: AdminDashboardClientProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [companies, setCompanies] = useState<Company[]>(initialCompanies);
  const [partners, setPartners] = useState<PartnerProfile[]>(initialPartners);
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initialAuditLogs);
  const [feedback, setFeedback] = useState<string | null>(null);

  const pendingVerifications =
    companies.filter((c) => c.verification_status === "pending").length +
    partners.filter((p) => p.verification_status === "pending").length;

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 4000);
  };

  const logAudit = async (
    action: string,
    entityType: string,
    entityId: string
  ) => {
    const supabase = createClient();
    const { data } = await supabase
      .from("audit_logs")
      .insert({
        actor_user_id: adminUserId,
        action,
        entity_type: entityType,
        entity_id: entityId,
      })
      .select("*")
      .single();
    if (data) setAuditLogs([data as AuditLog, ...auditLogs]);
  };

  const verifyCompany = async (
    companyId: string,
    status: "verified" | "rejected"
  ) => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("companies")
      .update({
        verification_status: status,
        verified_at: status === "verified" ? new Date().toISOString() : null,
      })
      .eq("id", companyId)
      .select("*")
      .single();

    if (!error && data) {
      setCompanies(
        companies.map((c) => (c.id === companyId ? (data as Company) : c))
      );
      await logAudit(`company_${status}`, "companies", companyId);
      notify(`Company marked ${status}.`);
    }
  };

  const verifyPartner = async (
    partnerId: string,
    status: "verified" | "rejected"
  ) => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("partner_profiles")
      .update({
        verification_status: status,
        verified_at: status === "verified" ? new Date().toISOString() : null,
      })
      .eq("id", partnerId)
      .select("*")
      .single();

    if (!error && data) {
      setPartners(
        partners.map((p) =>
          p.id === partnerId ? (data as PartnerProfile) : p
        )
      );
      await logAudit(`partner_${status}`, "partner_profiles", partnerId);
      notify(`Partner marked ${status}.`);
    }
  };

  const toggleFeaturedJob = async (job: Job) => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("jobs")
      .update({ is_featured: !job.is_featured })
      .eq("id", job.id)
      .select("*")
      .single();

    if (!error && data) {
      setJobs(jobs.map((j) => (j.id === job.id ? (data as Job) : j)));
      await logAudit("job_toggle_featured", "jobs", job.id);
    }
  };

  const toggleJobStatus = async (job: Job) => {
    const nextStatus = job.status === "open" ? "closed" : "open";
    const supabase = createClient();
    const { data, error } = await supabase
      .from("jobs")
      .update({ status: nextStatus })
      .eq("id", job.id)
      .select("*")
      .single();

    if (!error && data) {
      setJobs(jobs.map((j) => (j.id === job.id ? (data as Job) : j)));
      await logAudit(`job_${nextStatus}`, "jobs", job.id);
    }
  };

  const tabs: DashboardTabItem[] = [
    {
      id: "overview",
      label: "Analytics Overview",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: "verifications",
      label: "Verifications",
      icon: <ShieldCheck className="h-4 w-4" />,
      badgeCount: pendingVerifications,
    },
    {
      id: "candidates",
      label: "Candidates",
      icon: <Users className="h-4 w-4" />,
      badgeCount: initialCandidates.length,
    },
    {
      id: "employers",
      label: "Employers & Partners",
      icon: <Building2 className="h-4 w-4" />,
    },
    {
      id: "jobs",
      label: "Job Management",
      icon: <Briefcase className="h-4 w-4" />,
      badgeCount: jobs.length,
    },
    {
      id: "consents",
      label: "Consents & Requests",
      icon: <FileSearch className="h-4 w-4" />,
    },
    {
      id: "audit",
      label: "Audit & Resume Access",
      icon: <Activity className="h-4 w-4" />,
    },
  ];

  return (
    <DashboardShell
      roleLabel="Admin Governance"
      userName="Allchovine Administrator"
      userEmail={adminEmail}
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {feedback && (
        <div className="mb-6 rounded-2xl border border-[#397B86]/30 bg-[#F0EFF8] px-5 py-3 text-sm font-medium text-[#245B66]">
          {feedback}
        </div>
      )}

      {activeTab === "overview" && (
        <div className="space-y-8">
          <div>
            <h1 className="font-display text-3xl font-light text-[#222B2D]">
              Platform Governance &amp; Overview
            </h1>
            <p className="mt-1 text-sm text-[#526062]">
              Least-privilege administrative oversight across users,
              verifications, consent trails, and document access audits.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Total Users</CardDescription>
                <CardTitle className="text-2xl">
                  {initialProfiles.length}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[#526062]">
                {initialCandidates.length} candidates registered
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Employers &amp; Partners</CardDescription>
                <CardTitle className="text-2xl">
                  {companies.length + partners.length}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[#526062]">
                {pendingVerifications} awaiting verification
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Jobs &amp; Applications</CardDescription>
                <CardTitle className="text-2xl">
                  {jobs.filter((j) => j.status === "open").length} open
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[#526062]">
                {initialApplications.length} candidate applications
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Contact Consent Trails</CardDescription>
                <CardTitle className="text-2xl">
                  {initialContactRequests.length}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[#526062]">
                {auditLogs.length} audit log events recorded
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === "verifications" && (
        <div className="space-y-8">
          <div>
            <h2 className="font-display text-2xl font-light text-[#222B2D]">
              Employer Company Verifications
            </h2>
            <div className="mt-4 space-y-3">
              {companies.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-sm text-[#526062]">
                    No companies registered yet.
                  </CardContent>
                </Card>
              ) : (
                companies.map((c) => (
                  <Card key={c.id}>
                    <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
                      <div>
                        <p className="font-medium text-[#222B2D]">
                          {c.company_name}
                        </p>
                        <p className="text-xs text-[#526062]">
                          {c.industry_segment} · {c.headquarters_city || "India"}{" "}
                          · GST/Reg: {c.gst_or_registration_number || "N/A"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            c.verification_status === "verified"
                              ? "success"
                              : c.verification_status === "rejected"
                              ? "destructive"
                              : "warning"
                          }
                        >
                          {c.verification_status}
                        </Badge>
                        <Button
                          size="sm"
                          onClick={() => verifyCompany(c.id, "verified")}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Verify
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => verifyCompany(c.id, "rejected")}
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>

          <div>
            <h2 className="font-display text-2xl font-light text-[#222B2D]">
              Recruitment Partner Verifications
            </h2>
            <div className="mt-4 space-y-3">
              {partners.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-sm text-[#526062]">
                    No recruitment partners registered yet.
                  </CardContent>
                </Card>
              ) : (
                partners.map((p) => (
                  <Card key={p.id}>
                    <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
                      <div>
                        <p className="font-medium text-[#222B2D]">
                          {p.consultancy_name}
                        </p>
                        <p className="text-xs text-[#526062]">
                          {p.city || "India"} · Reg:{" "}
                          {p.registration_number || "N/A"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            p.verification_status === "verified"
                              ? "success"
                              : p.verification_status === "rejected"
                              ? "destructive"
                              : "warning"
                          }
                        >
                          {p.verification_status}
                        </Badge>
                        <Button
                          size="sm"
                          onClick={() => verifyPartner(p.id, "verified")}
                        >
                          Verify
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => verifyPartner(p.id, "rejected")}
                        >
                          Reject
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === "candidates" && (
        <Card>
          <CardHeader>
            <CardTitle>Registered Candidates ({initialCandidates.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {initialCandidates.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E8E7] p-4 text-sm"
              >
                <div>
                  <p className="font-medium text-[#222B2D]">
                    {c.full_name || c.email}
                  </p>
                  <p className="text-xs text-[#526062]">
                    {c.current_designation || "Designation unset"} ·{" "}
                    {c.industry_segment || "Segment unset"} ·{" "}
                    {c.city || "Location unset"}
                  </p>
                </div>
                <Badge variant="lavender">{c.profile_visibility}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {activeTab === "employers" && (
        <Card>
          <CardHeader>
            <CardTitle>User Directory ({initialProfiles.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {initialProfiles.map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between rounded-xl border border-[#E5E8E7] p-4 text-sm"
              >
                <div>
                  <p className="font-medium text-[#222B2D]">
                    {u.full_name || u.email}
                  </p>
                  <p className="text-xs text-[#526062]">{u.email}</p>
                </div>
                <Badge variant="ivory">{u.active_role}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {activeTab === "jobs" && (
        <div className="space-y-4">
          <h2 className="font-display text-2xl font-light text-[#222B2D]">
            All Platform Job Listings
          </h2>
          {jobs.map((job) => (
            <Card key={job.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant={job.status === "open" ? "success" : "outline"}>
                      {job.status}
                    </Badge>
                    {job.is_featured && (
                      <Badge variant="champagne">Featured</Badge>
                    )}
                  </div>
                  <p className="mt-2 font-medium text-[#222B2D]">{job.title}</p>
                  <p className="text-xs text-[#526062]">
                    {job.company_name} · {job.location}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleFeaturedJob(job)}
                  >
                    <Star className="h-3.5 w-3.5" />
                    {job.is_featured ? "Unfeature" : "Feature"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => toggleJobStatus(job)}
                  >
                    {job.status === "open" ? "Close" : "Reopen"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {activeTab === "consents" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>
                Contact Permission Requests ({initialContactRequests.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {initialContactRequests.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-xl border border-[#E5E8E7] p-4 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#222B2D]">
                      {r.requester_organisation} — {r.purpose}
                    </p>
                    <p className="text-[#526062]">
                      Created {formatDate(r.created_at)}
                    </p>
                  </div>
                  <Badge variant="lavender">{r.status}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                Candidate Consent Ledger ({initialConsents.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              {initialConsents.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-xl border border-[#E5E8E7] p-3"
                >
                  <span>{c.consent_type}</span>
                  <Badge variant={c.granted ? "success" : "outline"}>
                    {c.granted ? "Granted" : "Withdrawn"}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === "audit" && (
        <Card>
          <CardHeader>
            <CardTitle>Security, Resume Access &amp; Audit Logs</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {auditLogs.length === 0 ? (
              <p className="text-sm text-[#526062]">
                No audit events recorded yet.
              </p>
            ) : (
              auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E8E7] p-3 text-xs"
                >
                  <div>
                    <span className="font-semibold text-[#245B66]">
                      {log.action}
                    </span>{" "}
                    <span className="text-[#526062]">
                      on {log.entity_type} {log.entity_id ?? ""}
                    </span>
                  </div>
                  <span className="text-[#7A888A]">
                    {formatDate(log.created_at)}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}
    </DashboardShell>
  );
}
