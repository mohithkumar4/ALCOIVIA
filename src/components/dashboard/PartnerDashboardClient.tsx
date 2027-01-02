"use client";

import React, { useState } from "react";
import {
  LayoutDashboard,
  Briefcase,
  ClipboardList,
  Search,
  BookmarkCheck,
  Send,
  Plus,
  Loader2,
  Users,
  Edit3,
  XCircle,
  FileText,
} from "lucide-react";
import {
  DashboardShell,
  type DashboardTabItem,
} from "@/components/dashboard/DashboardShell";
import { CandidateDiscoveryPanel } from "@/components/dashboard/CandidateDiscoveryPanel";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  INDUSTRY_SEGMENTS,
  FUNCTIONAL_ROLES,
  EMPLOYMENT_TYPES,
  INDIAN_STATES_CITIES,
} from "@/lib/constants/alcobev";
import { createClient } from "@/lib/supabase/client";
import { formatDate, slugify } from "@/lib/utils";
import type {
  PartnerProfile,
  HiringMandate,
  DiscoverableCandidate,
  Shortlist,
  ContactRequest,
  Job,
  GuestApplication,
  ApplicationStatus,
} from "@/types/database";

interface PartnerDashboardClientProps {
  userId: string;
  userEmail: string;
  initialPartner: PartnerProfile;
  initialMandates: HiringMandate[];
  initialCandidates: DiscoverableCandidate[];
  initialShortlists: Shortlist[];
  initialRequests: ContactRequest[];
  initialJobs: Job[];
  initialGuestApplications: GuestApplication[];
}

export function PartnerDashboardClient({
  userId,
  userEmail,
  initialPartner,
  initialMandates,
  initialCandidates,
  initialShortlists,
  initialRequests,
  initialJobs,
  initialGuestApplications,
}: PartnerDashboardClientProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [partner, setPartner] = useState<PartnerProfile>(initialPartner);
  const [mandates, setMandates] = useState<HiringMandate[]>(initialMandates);
  const [candidates, setCandidates] =
    useState<DiscoverableCandidate[]>(initialCandidates);
  const [shortlists, setShortlists] = useState<Shortlist[]>(initialShortlists);
  const [requests, setRequests] = useState<ContactRequest[]>(initialRequests);
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [guestApplications, setGuestApplications] = useState<
    GuestApplication[]
  >(initialGuestApplications);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Job posting/editing state
  const [showJobForm, setShowJobForm] = useState(false);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [jobTitle, setJobTitle] = useState("");
  const [jobCompanyName, setJobCompanyName] = useState(
    initialPartner.consultancy_name || ""
  );
  const [jobLocation, setJobLocation] = useState<string>(
    INDIAN_STATES_CITIES[0]
  );
  const [jobSegment, setJobSegment] = useState<string>(
    INDUSTRY_SEGMENTS[0].title
  );
  const [jobFuncRole, setJobFuncRole] = useState<string>(FUNCTIONAL_ROLES[1]);
  const [jobExp, setJobExp] = useState("5–10 Years");
  const [jobType, setJobType] = useState<string>(EMPLOYMENT_TYPES[0]);
  const [jobCompRange, setJobCompRange] = useState("");
  const [jobDesc, setJobDesc] = useState("");

  // Mandate form state
  const [clientName, setClientName] = useState("");
  const [mandateTitle, setMandateTitle] = useState("");
  const [mandateSegment, setMandateSegment] = useState<string>(
    INDUSTRY_SEGMENTS[0].title
  );
  const [mandateRole, setMandateRole] = useState<string>(FUNCTIONAL_ROLES[1]);
  const [mandateLocation, setMandateLocation] = useState("Mumbai");
  const [mandateExp, setMandateExp] = useState("8–14 Years");
  const [mandateNotes, setMandateNotes] = useState("");

  const isVerified = partner.verification_status === "verified";

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 4500);
  };

  const refreshData = async () => {
    const supabase = createClient();
    const [{ data: m }, { data: sl }, { data: reqs }, { data: cands }, { data: jobRows }] =
      await Promise.all([
        supabase
          .from("hiring_mandates")
          .select("*")
          .eq("partner_user_id", userId)
          .order("created_at", { ascending: false }),
        supabase
          .from("shortlists")
          .select("*")
          .eq("owner_user_id", userId)
          .order("created_at", { ascending: false }),
        supabase
          .from("contact_requests")
          .select("*")
          .eq("requester_user_id", userId)
          .order("created_at", { ascending: false }),
        supabase.rpc("get_discoverable_candidates"),
        supabase
          .from("jobs")
          .select("*")
          .eq("posted_by_user_id", userId)
          .order("created_at", { ascending: false }),
      ]);

    if (m) setMandates(m as HiringMandate[]);
    if (sl) setShortlists(sl as Shortlist[]);
    if (reqs) setRequests(reqs as ContactRequest[]);
    if (cands) setCandidates(cands as DiscoverableCandidate[]);
    if (jobRows) setJobs(jobRows as Job[]);
  };

  const savePartnerJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = createClient();
      const companyDisplay =
        jobCompanyName.trim() || partner.consultancy_name || "Partner Mandate";

      if (editingJobId) {
        const { error } = await supabase
          .from("jobs")
          .update({
            title: jobTitle,
            company_name: companyDisplay,
            location: jobLocation,
            industry_segment: jobSegment,
            functional_role: jobFuncRole,
            experience_required: jobExp,
            employment_type: jobType,
            compensation_range: jobCompRange || null,
            description: jobDesc,
          })
          .eq("id", editingJobId);

        if (error) throw error;
        notify("Job vacancy updated.");
      } else {
        const { error } = await supabase.from("jobs").insert({
          slug: `${slugify(jobTitle)}-${Date.now().toString().slice(-5)}`,
          partner_id: partner.id,
          posted_by_user_id: userId,
          title: jobTitle,
          company_name: companyDisplay,
          location: jobLocation,
          industry_segment: jobSegment,
          functional_role: jobFuncRole,
          experience_required: jobExp,
          employment_type: jobType,
          compensation_range: jobCompRange || null,
          description: jobDesc,
          status: "open",
        });

        if (error) throw error;
        notify("Job vacancy published.");
      }

      setShowJobForm(false);
      setEditingJobId(null);
      setJobTitle("");
      setJobDesc("");
      await refreshData();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save job.");
    } finally {
      setSaving(false);
    }
  };

  const startEditJob = (job: Job) => {
    setEditingJobId(job.id);
    setJobTitle(job.title);
    setJobCompanyName(job.company_name);
    setJobLocation(job.location);
    setJobSegment(job.industry_segment);
    setJobFuncRole(job.functional_role || FUNCTIONAL_ROLES[1]);
    setJobExp(job.experience_required);
    setJobType(job.employment_type);
    setJobCompRange(job.compensation_range || "");
    setJobDesc(job.description);
    setShowJobForm(true);
  };

  const toggleJobStatus = async (job: Job) => {
    const nextStatus = job.status === "open" ? "closed" : "open";
    const supabase = createClient();
    const { error } = await supabase
      .from("jobs")
      .update({ status: nextStatus })
      .eq("id", job.id);
    if (!error) {
      await refreshData();
      notify(`Vacancy marked as ${nextStatus}.`);
    }
  };

  const openGuestResume = async (applicationId: string) => {
    const res = await fetch("/api/employer/guest-resume", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ applicationId }),
    });
    const payload = (await res.json()) as {
      signedUrl?: string;
      error?: string;
    };
    if (payload.signedUrl) {
      window.open(payload.signedUrl, "_blank", "noopener,noreferrer");
    } else {
      notify(payload.error || "Unable to open applicant resume.");
    }
  };

  const updateGuestApplicationStatus = async (
    appId: string,
    status: ApplicationStatus
  ) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("guest_applications")
      .update({ status })
      .eq("id", appId);
    if (!error) {
      setGuestApplications(
        guestApplications.map((a) => (a.id === appId ? { ...a, status } : a))
      );
      notify(`Application updated to ${status}.`);
    }
  };

  const savePartnerProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("partner_profiles")
        .update({
          consultancy_name: partner.consultancy_name,
          city: partner.city,
          state: partner.state,
          website: partner.website,
          years_in_operation: partner.years_in_operation,
          team_size: partner.team_size,
          registration_number: partner.registration_number,
          bio: partner.bio,
        })
        .eq("user_id", userId)
        .select("*")
        .single();

      if (error) throw error;
      if (data) setPartner(data as PartnerProfile);
      notify("Consultancy profile saved.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  const createMandate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("hiring_mandates").insert({
        partner_user_id: userId,
        client_company_name: clientName,
        mandate_title: mandateTitle,
        industry_segment: mandateSegment,
        functional_role: mandateRole,
        location: mandateLocation,
        experience_band: mandateExp,
        notes: mandateNotes || null,
        status: "active",
      });

      if (error) throw error;
      setClientName("");
      setMandateTitle("");
      setMandateNotes("");
      await refreshData();
      notify("Hiring mandate added.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to add mandate.");
    } finally {
      setSaving(false);
    }
  };

  const updateMandateStatus = async (
    id: string,
    status: HiringMandate["status"]
  ) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("hiring_mandates")
      .update({ status })
      .eq("id", id);
    if (!error) {
      await refreshData();
      notify(`Mandate status set to ${status}.`);
    }
  };

  const tabs: DashboardTabItem[] = [
    {
      id: "overview",
      label: "Overview",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: "profile",
      label: "Consultancy Profile",
      icon: <Briefcase className="h-4 w-4" />,
    },
    {
      id: "mandates",
      label: "Clients & Mandates",
      icon: <ClipboardList className="h-4 w-4" />,
      badgeCount: mandates.filter((m) => m.status === "active").length,
    },
    {
      id: "jobs",
      label: "Job Vacancies",
      icon: <Briefcase className="h-4 w-4" />,
      badgeCount: jobs.filter((j) => j.status === "open").length,
    },
    {
      id: "applications",
      label: "Applicants",
      icon: <Users className="h-4 w-4" />,
      badgeCount: guestApplications.length,
    },
    {
      id: "discovery",
      label: "Authorised Discovery",
      icon: <Search className="h-4 w-4" />,
    },
    {
      id: "shortlists",
      label: "Shortlists",
      icon: <BookmarkCheck className="h-4 w-4" />,
      badgeCount: shortlists.length,
    },
    {
      id: "requests",
      label: "Consent Requests",
      icon: <Send className="h-4 w-4" />,
      badgeCount: requests.length,
    },
  ];

  return (
    <DashboardShell
      roleLabel="Recruitment Partner"
      userName={partner.consultancy_name || "Partner Consultancy"}
      userEmail={userEmail}
      verificationStatus={partner.verification_status}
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
              {partner.consultancy_name || "Partner Search Desk"}
            </h1>
            <p className="mt-1 text-sm text-[#526062]">
              Coordinate client mandates, authorised candidate outreach, and
              assignment progression.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Active Mandates</CardDescription>
                <CardTitle className="text-2xl">
                  {mandates.filter((m) => m.status === "active").length}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[#526062]">
                {mandates.length} total logged
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Shortlists</CardDescription>
                <CardTitle className="text-2xl">{shortlists.length}</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[#526062]">
                Curated candidate shortlists
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Consent Requests</CardDescription>
                <CardTitle className="text-2xl">{requests.length}</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[#526062]">
                {requests.filter((r) => r.status === "approved").length} approved
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Verification</CardDescription>
                <CardTitle className="text-xl capitalize">
                  {partner.verification_status}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[#526062]">
                Admin-verified consultancy badge
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === "profile" && (
        <Card>
          <CardHeader>
            <CardTitle>Consultancy Registration &amp; Credentials</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={savePartnerProfile}
              className="grid grid-cols-1 gap-5 sm:grid-cols-2"
            >
              <div className="space-y-2">
                <Label>Consultancy Name</Label>
                <Input
                  required
                  value={partner.consultancy_name}
                  onChange={(e) =>
                    setPartner({ ...partner, consultancy_name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Business Registration / GST</Label>
                <Input
                  value={partner.registration_number ?? ""}
                  onChange={(e) =>
                    setPartner({
                      ...partner,
                      registration_number: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>City</Label>
                <Input
                  value={partner.city ?? ""}
                  onChange={(e) =>
                    setPartner({ ...partner, city: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>State</Label>
                <Input
                  value={partner.state ?? ""}
                  onChange={(e) =>
                    setPartner({ ...partner, state: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Website</Label>
                <Input
                  value={partner.website ?? ""}
                  onChange={(e) =>
                    setPartner({ ...partner, website: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Team Size</Label>
                <Input
                  value={partner.team_size ?? ""}
                  onChange={(e) =>
                    setPartner({ ...partner, team_size: e.target.value })
                  }
                  placeholder="e.g. 10–25 specialists"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Practice Overview</Label>
                <Textarea
                  value={partner.bio ?? ""}
                  onChange={(e) =>
                    setPartner({ ...partner, bio: e.target.value })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Partner Profile
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {activeTab === "mandates" && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Submit Client Hiring Mandate</CardTitle>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={createMandate}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2"
              >
                <div className="space-y-2">
                  <Label>Client Organisation</Label>
                  <Input
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Confidential or named client"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Mandate Role Title</Label>
                  <Input
                    required
                    value={mandateTitle}
                    onChange={(e) => setMandateTitle(e.target.value)}
                    placeholder="e.g. National Trade Marketing Head"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Industry Segment</Label>
                  <Select
                    value={mandateSegment}
                    onChange={(e) => setMandateSegment(e.target.value)}
                  >
                    {INDUSTRY_SEGMENTS.map((s) => (
                      <option key={s.slug} value={s.title}>
                        {s.title}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Functional Role</Label>
                  <Select
                    value={mandateRole}
                    onChange={(e) => setMandateRole(e.target.value)}
                  >
                    {FUNCTIONAL_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input
                    required
                    value={mandateLocation}
                    onChange={(e) => setMandateLocation(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Experience Band</Label>
                  <Input
                    value={mandateExp}
                    onChange={(e) => setMandateExp(e.target.value)}
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Assignment Brief / Notes</Label>
                  <Textarea
                    value={mandateNotes}
                    onChange={(e) => setMandateNotes(e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" disabled={saving}>
                    <Plus className="h-4 w-4" />
                    Log Mandate
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {mandates.map((m) => (
              <Card key={m.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="lavender">{m.industry_segment}</Badge>
                      <Badge
                        variant={m.status === "active" ? "success" : "outline"}
                      >
                        {m.status}
                      </Badge>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-medium text-[#222B2D]">
                      {m.mandate_title} — {m.client_company_name}
                    </h3>
                    <p className="text-xs text-[#526062]">
                      {m.location} · {m.experience_band} · Logged{" "}
                      {formatDate(m.created_at)}
                    </p>
                  </div>
                  <Select
                    className="w-36"
                    value={m.status}
                    onChange={(e) =>
                      updateMandateStatus(
                        m.id,
                        e.target.value as HiringMandate["status"]
                      )
                    }
                  >
                    <option value="active">Active</option>
                    <option value="on_hold">On Hold</option>
                    <option value="closed">Closed</option>
                  </Select>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {activeTab === "discovery" && (
        <CandidateDiscoveryPanel
          viewerRole="partner"
          viewerUserId={userId}
          organisationName={partner.consultancy_name}
          isVerified={isVerified}
          candidates={candidates}
          sentRequests={requests}
          shortlistedCandidateIds={shortlists.map((s) => s.candidate_user_id)}
          onRefresh={refreshData}
        />
      )}

      {activeTab === "shortlists" && (
        <div className="space-y-4">
          <h1 className="font-display text-2xl font-light text-[#222B2D]">
            Partner Shortlists
          </h1>
          {shortlists.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-sm text-[#526062]">
                No candidates shortlisted yet.
              </CardContent>
            </Card>
          ) : (
            shortlists.map((s) => {
              const cand = candidates.find(
                (c) => c.user_id === s.candidate_user_id
              );
              return (
                <Card key={s.id}>
                  <CardContent className="flex items-center justify-between p-5">
                    <div>
                      <p className="font-medium text-[#222B2D]">
                        {cand?.current_designation || "Shortlisted Candidate"}
                      </p>
                      <p className="text-xs text-[#526062]">
                        {cand?.industry_segment} · {cand?.city || "India"}
                      </p>
                    </div>
                    <Badge variant="ivory">{s.stage}</Badge>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      )}

      {activeTab === "requests" && (
        <div className="space-y-4">
          <h1 className="font-display text-2xl font-light text-[#222B2D]">
            Candidate Consent Requests
          </h1>
          {requests.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-sm text-[#526062]">
                No consent requests sent yet.
              </CardContent>
            </Card>
          ) : (
            requests.map((req) => (
              <Card key={req.id}>
                <CardContent className="flex items-center justify-between p-5">
                  <div>
                    <p className="font-medium text-[#222B2D]">{req.purpose}</p>
                    <p className="text-xs text-[#526062]">
                      Sent {formatDate(req.created_at)}
                    </p>
                  </div>
                  <Badge
                    variant={
                      req.status === "approved"
                        ? "success"
                        : req.status === "pending"
                        ? "warning"
                        : "destructive"
                    }
                  >
                    {req.status}
                  </Badge>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {activeTab === "jobs" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="font-display text-2xl font-light text-[#222B2D]">
              Job Vacancies
            </h1>
            <Button
              onClick={() => {
                setShowJobForm((p) => !p);
                setEditingJobId(null);
              }}
            >
              <Plus className="h-4 w-4" />
              {showJobForm ? "Close Form" : "Post New Vacancy"}
            </Button>
          </div>

          {showJobForm && (
            <Card>
              <CardHeader>
                <CardTitle>
                  {editingJobId ? "Edit Vacancy" : "Create New Vacancy"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={savePartnerJob}
                  className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                >
                  <div className="space-y-2">
                    <Label>Job Title</Label>
                    <Input
                      required
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder="e.g. Regional Sales Manager — West"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Client / Company Name</Label>
                    <Input
                      required
                      value={jobCompanyName}
                      onChange={(e) => setJobCompanyName(e.target.value)}
                      placeholder="Client organisation or Confidential"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Industry Segment</Label>
                    <Select
                      value={jobSegment}
                      onChange={(e) => setJobSegment(e.target.value)}
                    >
                      {INDUSTRY_SEGMENTS.map((s) => (
                        <option key={s.slug} value={s.title}>
                          {s.title}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Functional Role</Label>
                    <Select
                      value={jobFuncRole}
                      onChange={(e) => setJobFuncRole(e.target.value)}
                    >
                      {FUNCTIONAL_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Location</Label>
                    <Input
                      required
                      value={jobLocation}
                      onChange={(e) => setJobLocation(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Experience Required</Label>
                    <Input
                      required
                      value={jobExp}
                      onChange={(e) => setJobExp(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Employment Type</Label>
                    <Select
                      value={jobType}
                      onChange={(e) => setJobType(e.target.value)}
                    >
                      {EMPLOYMENT_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Compensation Band (Optional)</Label>
                    <Input
                      value={jobCompRange}
                      onChange={(e) => setJobCompRange(e.target.value)}
                      placeholder="e.g. INR 24–32 LPA"
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label>Role Description</Label>
                    <Textarea
                      required
                      value={jobDesc}
                      onChange={(e) => setJobDesc(e.target.value)}
                      placeholder="Detail scope, state excise/channel context, and expectations..."
                    />
                  </div>
                  <div className="sm:col-span-2 flex gap-3">
                    <Button type="submit" disabled={saving}>
                      {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                      {editingJobId ? "Update Vacancy" : "Publish Vacancy"}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setShowJobForm(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          <div className="space-y-4">
            {jobs.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-sm text-[#526062]">
                  No job vacancies posted yet.
                </CardContent>
              </Card>
            ) : (
              jobs.map((job) => (
                <Card key={job.id}>
                  <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            job.status === "open" ? "success" : "outline"
                          }
                        >
                          {job.status}
                        </Badge>
                        <Badge variant="lavender">
                          {job.industry_segment}
                        </Badge>
                      </div>
                      <h3 className="mt-2 font-display text-lg font-medium text-[#222B2D]">
                        {job.title}
                      </h3>
                      <p className="text-xs text-[#526062]">
                        {job.company_name} · {job.location} ·{" "}
                        {job.experience_required} · Posted{" "}
                        {formatDate(job.created_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => startEditJob(job)}
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => toggleJobStatus(job)}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        {job.status === "open" ? "Close" : "Reopen"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === "applications" && (
        <div className="space-y-4">
          <h1 className="font-display text-2xl font-light text-[#222B2D]">
            Incoming Applicants
          </h1>
          {guestApplications.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-sm text-[#526062]">
                Applications to your posted roles will appear here.
              </CardContent>
            </Card>
          ) : (
            guestApplications.map((app) => (
              <Card key={app.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#397B86]">
                      {app.jobs?.title}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-medium text-[#222B2D]">
                      {app.full_name}
                    </h3>
                    <p className="text-xs text-[#526062]">
                      {app.email} · {app.mobile_number} · Applied{" "}
                      {formatDate(app.created_at)}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => openGuestResume(app.id)}
                      >
                        <FileText className="h-3.5 w-3.5" />
                        View Resume ({app.resume_file_name})
                      </Button>
                    </div>
                  </div>
                  <Select
                    className="w-44"
                    value={app.status}
                    onChange={(e) =>
                      updateGuestApplicationStatus(
                        app.id,
                        e.target.value as ApplicationStatus
                      )
                    }
                  >
                    <option value="submitted">Submitted</option>
                    <option value="shortlisted">Shortlisted</option>
                    <option value="interviewing">Interviewing</option>
                    <option value="offered">Offered</option>
                    <option value="declined">Declined</option>
                  </Select>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </DashboardShell>
  );
}
