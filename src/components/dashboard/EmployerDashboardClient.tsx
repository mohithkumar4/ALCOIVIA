"use client";

import React, { useState } from "react";
import {
  LayoutDashboard,
  Building2,
  Briefcase,
  Search,
  BookmarkCheck,
  Users,
  Send,
  Plus,
  Edit3,
  XCircle,
  Loader2,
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
  Company,
  EmployerProfile,
  Job,
  DiscoverableCandidate,
  Shortlist,
  ContactRequest,
  Application,
  GuestApplication,
} from "@/types/database";

interface ApplicationWithJobAndCandidate extends Application {
  jobs?: Job;
  candidate_profiles?: {
    full_name: string;
    current_designation: string | null;
    city: string | null;
    industry_segment: string | null;
  } | null;
}

interface EmployerDashboardClientProps {
  userId: string;
  userEmail: string;
  initialEmployerProfile: EmployerProfile | null;
  initialCompany: Company | null;
  initialJobs: Job[];
  initialCandidates: DiscoverableCandidate[];
  initialShortlists: Shortlist[];
  initialRequests: ContactRequest[];
  initialApplications: ApplicationWithJobAndCandidate[];
  initialGuestApplications: GuestApplication[];
}

export function EmployerDashboardClient({
  userId,
  userEmail,
  initialEmployerProfile,
  initialCompany,
  initialJobs,
  initialCandidates,
  initialShortlists,
  initialRequests,
  initialApplications,
  initialGuestApplications,
}: EmployerDashboardClientProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const [company, setCompany] = useState<Company | null>(initialCompany);
  const [employerProfile, setEmployerProfile] =
    useState<EmployerProfile | null>(initialEmployerProfile);
  const [jobs, setJobs] = useState<Job[]>(initialJobs);
  const [candidates, setCandidates] =
    useState<DiscoverableCandidate[]>(initialCandidates);
  const [shortlists, setShortlists] = useState<Shortlist[]>(initialShortlists);
  const [requests, setRequests] = useState<ContactRequest[]>(initialRequests);
  const [applications, setApplications] =
    useState<ApplicationWithJobAndCandidate[]>(initialApplications);
  const [guestApplications, setGuestApplications] = useState<
    GuestApplication[]
  >(initialGuestApplications);

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Company form state
  const [compName, setCompName] = useState(initialCompany?.company_name ?? "");
  const [compSegment, setCompSegment] = useState(
    initialCompany?.industry_segment ?? INDUSTRY_SEGMENTS[0].title
  );
  const [compCity, setCompCity] = useState(
    initialCompany?.headquarters_city ?? ""
  );
  const [compState, setCompState] = useState(
    initialCompany?.headquarters_state ?? ""
  );
  const [compWebsite, setCompWebsite] = useState(initialCompany?.website ?? "");
  const [compGst, setCompGst] = useState(
    initialCompany?.gst_or_registration_number ?? ""
  );
  const [compDesc, setCompDesc] = useState(initialCompany?.description ?? "");
  const [empDesignation, setEmpDesignation] = useState(
    initialEmployerProfile?.designation ?? ""
  );

  // Job creation/edit form state
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [jobTitle, setJobTitle] = useState("");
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
  const [showJobForm, setShowJobForm] = useState(false);

  const verificationStatus =
    company?.verification_status ??
    employerProfile?.verification_status ??
    "pending";
  const isVerified = verificationStatus === "verified";

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 4500);
  };

  const refreshData = async () => {
    const supabase = createClient();
    const [{ data: sl }, { data: reqs }, { data: cands }, { data: jobRows }] =
      await Promise.all([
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

    if (sl) setShortlists(sl as Shortlist[]);
    if (reqs) setRequests(reqs as ContactRequest[]);
    if (cands) setCandidates(cands as DiscoverableCandidate[]);
    if (jobRows) setJobs(jobRows as Job[]);
  };

  const saveCompanyProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = createClient();
      let savedCompany = company;

      if (company) {
        const { data, error } = await supabase
          .from("companies")
          .update({
            company_name: compName,
            industry_segment: compSegment,
            headquarters_city: compCity,
            headquarters_state: compState,
            website: compWebsite,
            gst_or_registration_number: compGst,
            description: compDesc,
          })
          .eq("id", company.id)
          .select("*")
          .single();
        if (error) throw error;
        savedCompany = data as Company;
      } else {
        const { data, error } = await supabase
          .from("companies")
          .insert({
            owner_user_id: userId,
            company_name: compName,
            slug: `${slugify(compName)}-${Date.now().toString().slice(-4)}`,
            industry_segment: compSegment,
            headquarters_city: compCity,
            headquarters_state: compState,
            website: compWebsite,
            gst_or_registration_number: compGst,
            description: compDesc,
            verification_status: "pending",
          })
          .select("*")
          .single();
        if (error) throw error;
        savedCompany = data as Company;
      }

      setCompany(savedCompany);

      const { data: ep } = await supabase
        .from("employer_profiles")
        .upsert(
          {
            user_id: userId,
            company_id: savedCompany.id,
            designation: empDesignation,
            work_email: userEmail,
          },
          { onConflict: "user_id" }
        )
        .select("*")
        .single();
      if (ep) setEmployerProfile(ep as EmployerProfile);

      notify("Company profile saved and queued for verification review.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save company.");
    } finally {
      setSaving(false);
    }
  };

  const saveJobVacancy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!compName.trim() && !company?.company_name) {
      notify("Please register your company name under Company Profile first.");
      setActiveTab("company");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const orgName = company?.company_name || compName;

      if (editingJobId) {
        const { error } = await supabase
          .from("jobs")
          .update({
            title: jobTitle,
            company_name: orgName,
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
          company_id: company?.id ?? null,
          posted_by_user_id: userId,
          title: jobTitle,
          company_name: orgName,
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

  const updateApplicationStatus = async (
    appId: string,
    status: Application["status"]
  ) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("applications")
      .update({ status })
      .eq("id", appId);
    if (!error) {
      setApplications(
        applications.map((a) => (a.id === appId ? { ...a, status } : a))
      );
      notify(`Application updated to ${status}.`);
    }
  };

  const openApplicantResume = async (storagePath: string) => {
    const res = await fetch("/api/documents/signed-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bucket: "candidate-resumes",
        path: storagePath,
      }),
    });
    const payload = await res.json();
    if (payload.signedUrl) {
      window.open(payload.signedUrl, "_blank", "noopener,noreferrer");
    } else {
      notify(payload.error || "Unable to open applicant resume.");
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
    status: Application["status"]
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

  const tabs: DashboardTabItem[] = [
    {
      id: "overview",
      label: "Overview",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: "company",
      label: "Company & Verification",
      icon: <Building2 className="h-4 w-4" />,
    },
    {
      id: "jobs",
      label: "Job Vacancies",
      icon: <Briefcase className="h-4 w-4" />,
      badgeCount: jobs.filter((j) => j.status === "open").length,
    },
    {
      id: "discovery",
      label: "Candidate Discovery",
      icon: <Search className="h-4 w-4" />,
    },
    {
      id: "shortlists",
      label: "Shortlists",
      icon: <BookmarkCheck className="h-4 w-4" />,
      badgeCount: shortlists.length,
    },
    {
      id: "applications",
      label: "Applications",
      icon: <Users className="h-4 w-4" />,
      badgeCount: applications.length + guestApplications.length,
    },
    {
      id: "requests",
      label: "Contact Requests",
      icon: <Send className="h-4 w-4" />,
      badgeCount: requests.length,
    },
  ];

  return (
    <DashboardShell
      roleLabel="Employer"
      userName={company?.company_name || "Employer Account"}
      userEmail={userEmail}
      verificationStatus={verificationStatus}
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
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-light text-[#222B2D]">
                {company?.company_name || "Employer Hiring Desk"}
              </h1>
              <p className="mt-1 text-sm text-[#526062]">
                Manage vacancies, verify your organisation, and connect with
                consent-authorised Alcobev talent.
              </p>
            </div>
            <Button
              onClick={() => {
                setActiveTab("jobs");
                setShowJobForm(true);
                setEditingJobId(null);
              }}
            >
              <Plus className="h-4 w-4" />
              Create Job Vacancy
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Open Vacancies</CardDescription>
                <CardTitle className="text-2xl">
                  {jobs.filter((j) => j.status === "open").length}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[#526062]">
                {jobs.length} total posted
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Applications Received</CardDescription>
                <CardTitle className="text-2xl">
                  {applications.length + guestApplications.length}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[#526062]">
                Across active postings
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Shortlisted Talent</CardDescription>
                <CardTitle className="text-2xl">{shortlists.length}</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[#526062]">
                Curated talent bench
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Verification Status</CardDescription>
                <CardTitle className="text-xl capitalize">
                  {verificationStatus}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[#526062]">
                {isVerified
                  ? "Full consent outreach enabled"
                  : "Complete company details for review"}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === "company" && (
        <Card>
          <CardHeader>
            <CardTitle>Company Registration &amp; Verification</CardTitle>
            <CardDescription>
              Verification ensures candidate trust across India&apos;s Alcobev
              ecosystem.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={saveCompanyProfile}
              className="grid grid-cols-1 gap-5 sm:grid-cols-2"
            >
              <div className="space-y-2">
                <Label>Organisation Name</Label>
                <Input
                  required
                  value={compName}
                  onChange={(e) => setCompName(e.target.value)}
                  placeholder="e.g. Deccan Reserve Distillers Pvt Ltd"
                />
              </div>
              <div className="space-y-2">
                <Label>Your Designation</Label>
                <Input
                  value={empDesignation}
                  onChange={(e) => setEmpDesignation(e.target.value)}
                  placeholder="e.g. VP Human Resources"
                />
              </div>
              <div className="space-y-2">
                <Label>Primary Industry Segment</Label>
                <Select
                  value={compSegment}
                  onChange={(e) => setCompSegment(e.target.value)}
                >
                  {INDUSTRY_SEGMENTS.map((s) => (
                    <option key={s.slug} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label>GST / Corporate Registration Number</Label>
                <Input
                  value={compGst}
                  onChange={(e) => setCompGst(e.target.value)}
                  placeholder="For admin verification"
                />
              </div>
              <div className="space-y-2">
                <Label>Headquarters City</Label>
                <Input
                  value={compCity}
                  onChange={(e) => setCompCity(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>State</Label>
                <Input
                  value={compState}
                  onChange={(e) => setCompState(e.target.value)}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Corporate Website</Label>
                <Input
                  value={compWebsite}
                  onChange={(e) => setCompWebsite(e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Organisation Overview</Label>
                <Textarea
                  value={compDesc}
                  onChange={(e) => setCompDesc(e.target.value)}
                  placeholder="Describe your beverage portfolio, market footprint, and culture..."
                />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Company Profile
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {activeTab === "jobs" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="font-display text-2xl font-light text-[#222B2D]">
              Job Vacancies &amp; Hiring Requirements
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
                  onSubmit={saveJobVacancy}
                  className="grid grid-cols-1 gap-4 sm:grid-cols-2"
                >
                  <div className="space-y-2 sm:col-span-2">
                    <Label>Job Title</Label>
                    <Input
                      required
                      value={jobTitle}
                      onChange={(e) => setJobTitle(e.target.value)}
                      placeholder="e.g. State Head — Karnataka (IMFL & Luxury Spirits)"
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
                      placeholder="e.g. INR 28–36 LPA"
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label>Role Description</Label>
                    <Textarea
                      required
                      value={jobDesc}
                      onChange={(e) => setJobDesc(e.target.value)}
                      placeholder="Detail scope, state excise/channel context, and leadership expectations..."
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
                        {job.location} · {job.experience_required} · Posted{" "}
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

      {activeTab === "discovery" && (
        <CandidateDiscoveryPanel
          viewerRole="employer"
          viewerUserId={userId}
          organisationName={company?.company_name || compName}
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
            Shortlisted Candidates
          </h1>
          {shortlists.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-sm text-[#526062]">
                Shortlist professionals from Candidate Discovery to track them
                here.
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

      {activeTab === "applications" && (
        <div className="space-y-4">
          <h1 className="font-display text-2xl font-light text-[#222B2D]">
            Incoming Applications
          </h1>
          {applications.length === 0 && guestApplications.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-sm text-[#526062]">
                Applications to your posted roles will appear here.
              </CardContent>
            </Card>
          ) : (
            <>
              {guestApplications.map((app) => (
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
                          e.target.value as Application["status"]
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
              ))}
              {applications.map((app) => (
              <Card key={app.id}>
                <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#397B86]">
                      {app.jobs?.title}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-medium text-[#222B2D]">
                      {app.candidate_profiles?.full_name || "Applicant"}
                    </h3>
                    <p className="text-xs text-[#526062]">
                      {app.candidate_profiles?.current_designation} ·{" "}
                      {app.candidate_profiles?.city}
                    </p>
                    {app.cover_note && (
                      <p className="mt-2 text-xs italic text-[#4C5A5C]">
                        &ldquo;{app.cover_note}&rdquo;
                      </p>
                    )}
                    {app.resume_files && (
                      <div className="mt-3 flex items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            openApplicantResume(app.resume_files!.storage_path)
                          }
                        >
                          <FileText className="h-3.5 w-3.5" />
                          View Resume ({app.resume_files.file_name})
                        </Button>
                      </div>
                    )}
                  </div>
                  <Select
                    className="w-44"
                    value={app.status}
                    onChange={(e) =>
                      updateApplicationStatus(
                        app.id,
                        e.target.value as Application["status"]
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
              ))}
            </>
          )}
        </div>
      )}

      {activeTab === "requests" && (
        <div className="space-y-4">
          <h1 className="font-display text-2xl font-light text-[#222B2D]">
            Sent Contact Permission Requests
          </h1>
          {requests.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-sm text-[#526062]">
                No contact requests sent yet.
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
    </DashboardShell>
  );
}
