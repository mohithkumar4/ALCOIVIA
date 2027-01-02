"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  UserCheck,
  Briefcase,
  FileText,
  Bookmark,
  ShieldCheck,
  Lock,
  Settings,
  Plus,
  Trash2,
  Upload,
  CheckCircle2,
  XCircle,
  Loader2,
  Download,
} from "lucide-react";
import {
  DashboardShell,
  type DashboardTabItem,
} from "@/components/dashboard/DashboardShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  INDUSTRY_SEGMENTS,
  FUNCTIONAL_ROLES,
  SALES_CHANNELS,
  INDIAN_STATES_CITIES,
  NOTICE_PERIODS,
} from "@/lib/constants/alcobev";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils";
import type {
  CandidateProfile,
  WorkExperience,
  ResumeFile,
  Application,
  ContactRequest,
  CandidateConsent,
  Job,
} from "@/types/database";

interface SavedJobWithJob {
  id: string;
  job_id: string;
  created_at: string;
  jobs?: Job | null;
}

interface CandidateDashboardClientProps {
  userId: string;
  userEmail: string;
  initialProfile: CandidateProfile;
  initialExperience: WorkExperience[];
  initialSkills: { id: string; skill_name: string; proficiency: string | null }[];
  initialResumes: ResumeFile[];
  initialApplications: Application[];
  initialSavedJobs: SavedJobWithJob[];
  initialContactRequests: ContactRequest[];
  initialConsents: CandidateConsent[];
  initialOpenJobs: Job[];
  unreadNotifications: number;
}

export function CandidateDashboardClient({
  userId,
  userEmail,
  initialProfile,
  initialExperience,
  initialSkills,
  initialResumes,
  initialApplications,
  initialSavedJobs,
  initialContactRequests,
  initialConsents,
  initialOpenJobs,
  unreadNotifications,
}: CandidateDashboardClientProps) {
  const [activeTab, setActiveTab] = useState(
    initialProfile?.onboarding_completed ? "overview" : "profile"
  );
  const [onboardingStep, setOnboardingStep] = useState(1);

  const [profile, setProfile] = useState<CandidateProfile>(initialProfile);
  const [experiences, setExperiences] =
    useState<WorkExperience[]>(initialExperience);
  const [skills, setSkills] = useState(initialSkills);
  const [resumes, setResumes] = useState<ResumeFile[]>(initialResumes);
  const [applications, setApplications] =
    useState<Application[]>(initialApplications);
  const [savedJobs, setSavedJobs] =
    useState<SavedJobWithJob[]>(initialSavedJobs);
  const [contactRequests, setContactRequests] = useState<ContactRequest[]>(
    initialContactRequests
  );
  const [consents, setConsents] =
    useState<CandidateConsent[]>(initialConsents);

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // New work experience form
  const [expOrg, setExpOrg] = useState("");
  const [expRole, setExpRole] = useState("");
  const [expSegment, setExpSegment] = useState<string>(
    INDUSTRY_SEGMENTS[0].title
  );
  const [expCurrent, setExpCurrent] = useState(false);

  // New skill input
  const [newSkill, setNewSkill] = useState("");

  // In-dashboard Jobs & Apply state
  const [jobSearch, setJobSearch] = useState("");
  const [jobSegmentFilter, setJobSegmentFilter] = useState("all");
  const [selectedJob, setSelectedJob] = useState<Job | null>(
    initialOpenJobs[0] ?? null
  );
  const [applyResumeId, setApplyResumeId] = useState<string>(
    initialResumes.find((r) => r.document_type === "resume")?.id ?? ""
  );
  const [applyCoverNote, setApplyCoverNote] = useState("");
  const [applyingJobId, setApplyingJobId] = useState<string | null>(null);

  const pendingRequestCount = contactRequests.filter(
    (r) => r.status === "pending"
  ).length;

  const tabs: DashboardTabItem[] = [
    {
      id: "overview",
      label: "Overview",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      id: "jobs",
      label: "Jobs",
      icon: <Briefcase className="h-4 w-4" />,
      badgeCount: initialOpenJobs.length,
    },
    {
      id: "profile",
      label: "My Profile & Onboarding",
      icon: <UserCheck className="h-4 w-4" />,
    },
    {
      id: "resumes",
      label: "Resume & Certificates",
      icon: <FileText className="h-4 w-4" />,
    },
    {
      id: "applications",
      label: "My Applications",
      icon: <Briefcase className="h-4 w-4" />,
      badgeCount: applications.length,
    },
    {
      id: "saved",
      label: "Saved Opportunities",
      icon: <Bookmark className="h-4 w-4" />,
      badgeCount: savedJobs.length,
    },
    {
      id: "requests",
      label: "Contact Requests",
      icon: <ShieldCheck className="h-4 w-4" />,
      badgeCount: pendingRequestCount,
    },
    {
      id: "privacy",
      label: "Privacy & Consent",
      icon: <Lock className="h-4 w-4" />,
    },
    {
      id: "settings",
      label: "Account Settings",
      icon: <Settings className="h-4 w-4" />,
    },
  ];

  const notify = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 4500);
  };

  const saveProfile = async (markComplete = false) => {
    setSaving(true);
    try {
      const supabase = createClient();
      const payload = {
        full_name: profile.full_name,
        email: profile.email || userEmail,
        mobile_number: profile.mobile_number,
        city: profile.city,
        state: profile.state,
        current_designation: profile.current_designation,
        total_experience_years: profile.total_experience_years,
        functional_role: profile.functional_role,
        industry_segment: profile.industry_segment,
        product_expertise: profile.product_expertise,
        sales_channel_expertise: profile.sales_channel_expertise ?? [],
        education: profile.education,
        current_ctc_lpa: profile.current_ctc_lpa,
        expected_ctc_lpa: profile.expected_ctc_lpa,
        notice_period: profile.notice_period,
        employment_status: profile.employment_status,
        preferred_locations: profile.preferred_locations ?? [],
        relocation_preference: profile.relocation_preference,
        headline: profile.headline,
        summary: profile.summary,
        profile_visibility: profile.profile_visibility,
        recruitment_comm_consent: profile.recruitment_comm_consent,
        info_sharing_consent: profile.info_sharing_consent,
        onboarding_completed: markComplete
          ? true
          : profile.onboarding_completed,
      };

      const { data, error } = await supabase
        .from("candidate_profiles")
        .upsert(
          {
            user_id: userId,
            ...payload,
          },
          { onConflict: "user_id" }
        )
        .select("*")
        .single();

      if (error) throw error;
      if (data) setProfile(data as CandidateProfile);

      // Sync basic name/phone to core profiles table
      await supabase
        .from("profiles")
        .update({
          full_name: profile.full_name,
          phone: profile.mobile_number,
        })
        .eq("id", userId);

      notify(
        markComplete
          ? "Onboarding completed and saved."
          : "Profile updated in Supabase."
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  const toggleArrayValue = (
    field: "sales_channel_expertise" | "preferred_locations",
    val: string
  ) => {
    const current = profile[field] ?? [];
    const next = current.includes(val)
      ? current.filter((item) => item !== val)
      : [...current, val];
    setProfile({ ...profile, [field]: next });
  };

  const addExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expOrg.trim() || !expRole.trim()) return;
    const supabase = createClient();
    const { data, error } = await supabase
      .from("work_experience")
      .insert({
        candidate_user_id: userId,
        organisation_name: expOrg.trim(),
        designation: expRole.trim(),
        industry_segment: expSegment,
        is_current: expCurrent,
      })
      .select("*")
      .single();

    if (!error && data) {
      setExperiences([data as WorkExperience, ...experiences]);
      setExpOrg("");
      setExpRole("");
      setExpCurrent(false);
      notify("Work experience added.");
    }
  };

  const deleteExperience = async (id: string) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("work_experience")
      .delete()
      .eq("id", id);
    if (!error) {
      setExperiences(experiences.filter((x) => x.id !== id));
    }
  };

  const addSkill = async () => {
    if (!newSkill.trim()) return;
    const supabase = createClient();
    const { data, error } = await supabase
      .from("candidate_skills")
      .insert({
        candidate_user_id: userId,
        skill_name: newSkill.trim(),
      })
      .select("id, skill_name, proficiency")
      .single();

    if (!error && data) {
      setSkills([...skills, data]);
      setNewSkill("");
    }
  };

  const removeSkill = async (id: string) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("candidate_skills")
      .delete()
      .eq("id", id);
    if (!error) setSkills(skills.filter((s) => s.id !== id));
  };

  const handleResumeUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    docType: "resume" | "certificate"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);

    try {
      const supabase = createClient();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const storagePath = `${userId}/${Date.now()}-${safeName}`;

      const { error: uploadErr } = await supabase.storage
        .from("candidate-resumes")
        .upload(storagePath, file, { upsert: false });

      if (uploadErr) throw uploadErr;

      const { data: row, error: dbErr } = await supabase
        .from("resume_files")
        .insert({
          user_id: userId,
          file_name: file.name,
          storage_path: storagePath,
          mime_type: file.type,
          file_size_bytes: file.size,
          document_type: docType,
          is_primary: docType === "resume" && resumes.length === 0,
        })
        .select("*")
        .single();

      if (dbErr) throw dbErr;
      if (row) {
        const uploaded = row as ResumeFile;
        setResumes([uploaded, ...resumes]);
        if (docType === "resume") {
          setApplyResumeId(uploaded.id);
        }
      }
      notify("Document securely uploaded to private vault.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const openSignedDocument = async (path: string) => {
    const res = await fetch("/api/documents/signed-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bucket: "candidate-resumes", path }),
    });
    const payload = await res.json();
    if (payload.signedUrl) {
      window.open(payload.signedUrl, "_blank", "noopener,noreferrer");
    } else {
      notify(payload.error || "Unable to open document.");
    }
  };

  const deleteDocument = async (file: ResumeFile) => {
    const supabase = createClient();
    await supabase.storage
      .from("candidate-resumes")
      .remove([file.storage_path]);
    const { error } = await supabase
      .from("resume_files")
      .delete()
      .eq("id", file.id);
    if (!error) {
      setResumes(resumes.filter((r) => r.id !== file.id));
      notify("Document deleted.");
    }
  };

  const respondContactRequest = async (
    reqId: string,
    nextStatus: "approved" | "declined" | "revoked"
  ) => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("contact_requests")
      .update({
        status: nextStatus,
        responded_at: new Date().toISOString(),
      })
      .eq("id", reqId)
      .select("*")
      .single();

    if (!error && data) {
      setContactRequests(
        contactRequests.map((r) =>
          r.id === reqId ? (data as ContactRequest) : r
        )
      );
      notify(`Contact request marked as ${nextStatus}.`);
    }
  };

  const updateConsentSetting = async (
    consentType: CandidateConsent["consent_type"],
    granted: boolean
  ) => {
    const supabase = createClient();
    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from("candidate_consents")
      .upsert(
        {
          candidate_user_id: userId,
          consent_type: consentType,
          granted,
          granted_at: granted ? now : null,
          withdrawn_at: granted ? null : now,
          updated_at: now,
        },
        { onConflict: "candidate_user_id,consent_type" }
      )
      .select("*")
      .single();

    if (!error && data) {
      const updated = consents.some((c) => c.consent_type === consentType)
        ? consents.map((c) =>
            c.consent_type === consentType ? (data as CandidateConsent) : c
          )
        : [...consents, data as CandidateConsent];
      setConsents(updated);

      if (consentType === "recruitment_communication") {
        setProfile({ ...profile, recruitment_comm_consent: granted });
        await supabase
          .from("candidate_profiles")
          .update({ recruitment_comm_consent: granted })
          .eq("user_id", userId);
      }
      if (consentType === "information_sharing") {
        setProfile({ ...profile, info_sharing_consent: granted });
        await supabase
          .from("candidate_profiles")
          .update({ info_sharing_consent: granted })
          .eq("user_id", userId);
      }

      notify(granted ? "Consent granted." : "Consent withdrawn.");
    }
  };

  const withdrawApplication = async (appId: string) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("applications")
      .update({ status: "withdrawn" })
      .eq("id", appId);
    if (!error) {
      setApplications(
        applications.map((a) =>
          a.id === appId ? { ...a, status: "withdrawn" } : a
        )
      );
      notify("Application withdrawn.");
    }
  };

  const removeSavedJob = async (savedId: string) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("saved_jobs")
      .delete()
      .eq("id", savedId);
    if (!error) {
      setSavedJobs(savedJobs.filter((s) => s.id !== savedId));
    }
  };

  const isConsentGranted = (
    type: CandidateConsent["consent_type"],
    fallback: boolean
  ) => {
    const row = consents.find((c) => c.consent_type === type);
    return row ? row.granted : fallback;
  };

  const applyToJob = async (job: Job) => {
    const resumeChoices = resumes.filter((r) => r.document_type === "resume");
    const chosenResumeId = applyResumeId || resumeChoices[0]?.id || "";
    if (!chosenResumeId) {
      notify("Please upload or select a resume before applying.");
      return;
    }

    setApplyingJobId(job.id);
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("applications")
        .insert({
          job_id: job.id,
          candidate_user_id: userId,
          cover_note: applyCoverNote.trim() || null,
          resume_file_id: chosenResumeId,
          status: "submitted",
        })
        .select("*, jobs(*), resume_files(*)")
        .single();

      if (error) {
        if (error.code === "23505") {
          notify("You have already applied to this job.");
          return;
        }
        throw error;
      }

      if (data) {
        setApplications([data as Application, ...applications]);
        setApplyCoverNote("");
        notify(`Applied to ${job.title}. Track status under My Applications.`);
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to submit application.");
    } finally {
      setApplyingJobId(null);
    }
  };

  return (
    <DashboardShell
      roleLabel="Candidate"
      userName={profile.full_name || "Candidate"}
      userEmail={userEmail}
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      unreadNotifications={unreadNotifications}
      hidePublicLinks
      logoHref="/candidate/dashboard"
    >
      {statusMessage && (
        <div className="mb-6 rounded-2xl border border-[#397B86]/30 bg-[#F0EFF8] px-5 py-3 text-sm font-medium text-[#245B66]">
          {statusMessage}
        </div>
      )}

      {/* OVERVIEW */}
      {activeTab === "overview" && (
        <div className="space-y-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="font-display text-3xl font-light text-[#222B2D]">
                Welcome, {profile.full_name || "Alcobev Professional"}
              </h1>
              <p className="mt-1 text-sm text-[#526062]">
                {profile.current_designation ||
                  "Complete your industry profile to unlock curated mandates."}
              </p>
            </div>
            <Button
              type="button"
              onClick={() => setActiveTab("jobs")}
              className="inline-flex items-center gap-2 rounded-full bg-[#245B66] px-6 py-2.5 text-xs font-medium uppercase tracking-wider text-white hover:bg-[#1C4952]"
            >
              Browse Open Jobs
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Profile Status</CardDescription>
                <CardTitle className="text-2xl">
                  {profile.onboarding_completed ? "Complete" : "In Progress"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Badge variant="lavender">
                  Visibility: {profile.profile_visibility.replace("_", " ")}
                </Badge>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Active Applications</CardDescription>
                <CardTitle className="text-2xl">
                  {
                    applications.filter((a) => a.status !== "withdrawn")
                      .length
                  }
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[#526062]">
                Track roles directly in your pipeline
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Pending Consent Requests</CardDescription>
                <CardTitle className="text-2xl">
                  {pendingRequestCount}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[#526062]">
                Requires your explicit approval
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Private Documents</CardDescription>
                <CardTitle className="text-2xl">{resumes.length}</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[#526062]">
                Encrypted &amp; never publicly indexed
              </CardContent>
            </Card>
          </div>

          {!profile.onboarding_completed && (
            <Card className="border-[#B69B70]/50 bg-[#F8F6F0]">
              <CardHeader>
                <CardTitle>Complete Your Multi-Step Onboarding</CardTitle>
                <CardDescription>
                  Add your Alcobev segment, sales channels, compensation band,
                  and privacy settings.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={() => setActiveTab("profile")}>
                  Continue Onboarding
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* MULTI-STEP PROFILE & ONBOARDING */}
      {activeTab === "profile" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-light text-[#222B2D]">
                Candidate Profile &amp; Onboarding
              </h1>
              <p className="text-sm text-[#526062]">
                Structured around India&apos;s Alcobev verticals and commercial
                channels.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { n: 1, label: "1. Personal" },
                { n: 2, label: "2. Professional" },
                { n: 3, label: "3. Recruitment" },
                { n: 4, label: "4. Privacy" },
              ].map((s) => (
                <button
                  key={s.n}
                  type="button"
                  onClick={() => setOnboardingStep(s.n)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                    onboardingStep === s.n
                      ? "bg-[#245B66] text-white"
                      : "bg-white border border-[#DCE1E1] text-[#4C5A5C]"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {onboardingStep === 1 && (
            <Card>
              <CardHeader>
                <CardTitle>Step 1 — Personal Information</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input
                    value={profile.full_name}
                    onChange={(e) =>
                      setProfile({ ...profile, full_name: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input
                    value={profile.email || userEmail}
                    onChange={(e) =>
                      setProfile({ ...profile, email: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Mobile Number</Label>
                  <Input
                    value={profile.mobile_number ?? ""}
                    onChange={(e) =>
                      setProfile({ ...profile, mobile_number: e.target.value })
                    }
                    placeholder="+91 ..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>City</Label>
                  <Input
                    value={profile.city ?? ""}
                    onChange={(e) =>
                      setProfile({ ...profile, city: e.target.value })
                    }
                    placeholder="Mumbai / Bengaluru / Gurugram"
                  />
                </div>
                <div className="space-y-2">
                  <Label>State</Label>
                  <Input
                    value={profile.state ?? ""}
                    onChange={(e) =>
                      setProfile({ ...profile, state: e.target.value })
                    }
                    placeholder="Maharashtra / Karnataka"
                  />
                </div>
                <div className="sm:col-span-2 flex justify-between pt-4">
                  <Button
                    variant="outline"
                    onClick={() => saveProfile(false)}
                    disabled={saving}
                  >
                    Save Draft
                  </Button>
                  <Button onClick={() => setOnboardingStep(2)}>
                    Next: Professional Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {onboardingStep === 2 && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Step 2 — Alcobev Professional Expertise</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Current Designation</Label>
                    <Input
                      value={profile.current_designation ?? ""}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          current_designation: e.target.value,
                        })
                      }
                      placeholder="e.g. Regional Sales Manager"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Total Experience (Years)</Label>
                    <Input
                      type="number"
                      step="0.5"
                      value={profile.total_experience_years ?? ""}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          total_experience_years: e.target.value
                            ? Number(e.target.value)
                            : null,
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Primary Industry Segment</Label>
                    <Select
                      value={profile.industry_segment ?? ""}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          industry_segment: e.target.value,
                        })
                      }
                    >
                      <option value="">Select segment</option>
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
                      value={profile.functional_role ?? ""}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          functional_role: e.target.value,
                        })
                      }
                    >
                      <option value="">Select functional discipline</option>
                      {FUNCTIONAL_ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label>Product Expertise</Label>
                    <Input
                      value={profile.product_expertise ?? ""}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          product_expertise: e.target.value,
                        })
                      }
                      placeholder="e.g. Single Malts, Prestige IMFL, Sparkling Wine, Craft IPA"
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label>Sales Channel Expertise</Label>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {SALES_CHANNELS.map((ch) => {
                        const active = (
                          profile.sales_channel_expertise ?? []
                        ).includes(ch);
                        return (
                          <button
                            key={ch}
                            type="button"
                            onClick={() =>
                              toggleArrayValue("sales_channel_expertise", ch)
                            }
                            className={`rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                              active
                                ? "bg-[#245B66] text-white"
                                : "border border-[#DCE1E1] bg-white text-[#4C5A5C]"
                            }`}
                          >
                            {ch}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label>Education &amp; Certifications (e.g. WSET, IBD)</Label>
                    <Input
                      value={profile.education ?? ""}
                      onChange={(e) =>
                        setProfile({ ...profile, education: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2 sm:col-span-2">
                    <Label>Executive Summary</Label>
                    <Textarea
                      value={profile.summary ?? ""}
                      onChange={(e) =>
                        setProfile({ ...profile, summary: e.target.value })
                      }
                      placeholder="Summarise territories managed, P&L scope, or production achievements..."
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Work Experience & Skills */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">
                      Previous Organisations
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <form onSubmit={addExperience} className="space-y-3">
                      <Input
                        placeholder="Organisation name"
                        value={expOrg}
                        onChange={(e) => setExpOrg(e.target.value)}
                      />
                      <Input
                        placeholder="Designation"
                        value={expRole}
                        onChange={(e) => setExpRole(e.target.value)}
                      />
                      <Select
                        value={expSegment}
                        onChange={(e) => setExpSegment(e.target.value)}
                      >
                        {INDUSTRY_SEGMENTS.map((s) => (
                          <option key={s.slug} value={s.title}>
                            {s.title}
                          </option>
                        ))}
                      </Select>
                      <label className="flex items-center gap-2 text-xs text-[#4C5A5C]">
                        <input
                          type="checkbox"
                          checked={expCurrent}
                          onChange={(e) => setExpCurrent(e.target.checked)}
                        />
                        Current organisation
                      </label>
                      <Button type="submit" size="sm" variant="outline">
                        <Plus className="h-3.5 w-3.5" />
                        Add Organisation
                      </Button>
                    </form>

                    <div className="space-y-2 pt-2">
                      {experiences.map((exp) => (
                        <div
                          key={exp.id}
                          className="flex items-center justify-between rounded-xl border border-[#E5E8E7] p-3 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-[#222B2D]">
                              {exp.designation}
                            </p>
                            <p className="text-[#526062]">
                              {exp.organisation_name}{" "}
                              {exp.is_current ? "(Current)" : ""}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteExperience(exp.id)}
                            className="text-red-600 hover:text-red-700"
                            aria-label="Delete experience"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">
                      Professional Skills
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-2">
                      <Input
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        placeholder="e.g. State Excise Licensing"
                      />
                      <Button type="button" onClick={addSkill} variant="outline">
                        Add
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {skills.map((s) => (
                        <span
                          key={s.id}
                          className="inline-flex items-center gap-2 rounded-full bg-[#F0EFF8] px-3 py-1 text-xs font-medium text-[#245B66]"
                        >
                          {s.skill_name}
                          <button
                            type="button"
                            onClick={() => removeSkill(s.id)}
                            className="text-[#526062] hover:text-red-600"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="flex justify-between">
                <Button variant="ghost" onClick={() => setOnboardingStep(1)}>
                  Back
                </Button>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => saveProfile(false)}
                    disabled={saving}
                  >
                    Save Draft
                  </Button>
                  <Button onClick={() => setOnboardingStep(3)}>
                    Next: Recruitment Preferences
                  </Button>
                </div>
              </div>
            </div>
          )}

          {onboardingStep === 3 && (
            <Card>
              <CardHeader>
                <CardTitle>
                  Step 3 — Compensation, Notice Period &amp; Locations
                </CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Current CTC (INR LPA)</Label>
                  <Input
                    type="number"
                    step="0.5"
                    value={profile.current_ctc_lpa ?? ""}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        current_ctc_lpa: e.target.value
                          ? Number(e.target.value)
                          : null,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Expected CTC (INR LPA)</Label>
                  <Input
                    type="number"
                    step="0.5"
                    value={profile.expected_ctc_lpa ?? ""}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        expected_ctc_lpa: e.target.value
                          ? Number(e.target.value)
                          : null,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Notice Period</Label>
                  <Select
                    value={profile.notice_period ?? ""}
                    onChange={(e) =>
                      setProfile({ ...profile, notice_period: e.target.value })
                    }
                  >
                    <option value="">Select notice period</option>
                    {NOTICE_PERIODS.map((np) => (
                      <option key={np} value={np}>
                        {np}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Employment Status</Label>
                  <Select
                    value={profile.employment_status ?? "Employed"}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        employment_status: e.target.value,
                      })
                    }
                  >
                    <option value="Employed — Open to Select Roles">
                      Employed — Open to Select Roles
                    </option>
                    <option value="Actively Exploring">
                      Actively Exploring
                    </option>
                    <option value="Serving Notice Period">
                      Serving Notice Period
                    </option>
                    <option value="Immediately Available">
                      Immediately Available
                    </option>
                  </Select>
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Preferred Locations</Label>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {INDIAN_STATES_CITIES.map((loc) => {
                      const active = (
                        profile.preferred_locations ?? []
                      ).includes(loc);
                      return (
                        <button
                          key={loc}
                          type="button"
                          onClick={() =>
                            toggleArrayValue("preferred_locations", loc)
                          }
                          className={`rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                            active
                              ? "bg-[#245B66] text-white"
                              : "border border-[#DCE1E1] bg-white text-[#4C5A5C]"
                          }`}
                        >
                          {loc}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Relocation Preference</Label>
                  <Select
                    value={profile.relocation_preference ?? "Open to Relocate"}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        relocation_preference: e.target.value,
                      })
                    }
                  >
                    <option value="Open to Relocate Pan-India">
                      Open to Relocate Pan-India
                    </option>
                    <option value="Open within Current Region">
                      Open within Current Region
                    </option>
                    <option value="Current City Only">Current City Only</option>
                  </Select>
                </div>

                <div className="sm:col-span-2 flex justify-between pt-4">
                  <Button variant="ghost" onClick={() => setOnboardingStep(2)}>
                    Back
                  </Button>
                  <Button onClick={() => setOnboardingStep(4)}>
                    Next: Privacy &amp; Complete
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {onboardingStep === 4 && (
            <Card>
              <CardHeader>
                <CardTitle>
                  Step 4 — Visibility &amp; Consent Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label>Profile Visibility</Label>
                  <Select
                    value={profile.profile_visibility}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        profile_visibility: e.target.value as CandidateProfile["profile_visibility"],
                      })
                    }
                  >
                    <option value="consent_only">
                      Consent Only — Discoverable anonymised; identity shared
                      only after my approval
                    </option>
                    <option value="network_anonymized">
                      Network Anonymised — Verified employers/partners see
                      functional credentials
                    </option>
                    <option value="private">
                      Completely Private — Visible only when I apply directly
                    </option>
                  </Select>
                </div>

                <label className="flex items-start gap-3 rounded-xl border border-[#E5E8E7] p-4 text-sm">
                  <input
                    type="checkbox"
                    checked={profile.recruitment_comm_consent}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        recruitment_comm_consent: e.target.checked,
                      })
                    }
                    className="mt-1"
                  />
                  <span>
                    <strong>Recruitment Communication Consent:</strong> Allow
                    Allchovine to notify me regarding relevant Alcobev mandates.
                  </span>
                </label>

                <label className="flex items-start gap-3 rounded-xl border border-[#E5E8E7] p-4 text-sm">
                  <input
                    type="checkbox"
                    checked={profile.info_sharing_consent}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        info_sharing_consent: e.target.checked,
                      })
                    }
                    className="mt-1"
                  />
                  <span>
                    <strong>Information Sharing Consent:</strong> Allow sharing
                    my approved profile details when I accept a contact request.
                  </span>
                </label>

                <div className="flex justify-between pt-4">
                  <Button variant="ghost" onClick={() => setOnboardingStep(3)}>
                    Back
                  </Button>
                  <Button onClick={() => saveProfile(true)} disabled={saving}>
                    {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                    Save &amp; Complete Onboarding
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* RESUME & DOCUMENTS */}
      {activeTab === "resumes" && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-light text-[#222B2D]">
              Resume &amp; Certificates Vault
            </h1>
            <p className="text-sm text-[#526062]">
              Stored in private Supabase storage buckets; accessed solely via
              short-lived signed URLs.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Upload Resume (PDF/DOCX)</CardTitle>
              </CardHeader>
              <CardContent>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#397B86]/50 bg-[#F8F6F0]/60 p-6 text-center hover:bg-[#F0EFF8]/60">
                  <Upload className="h-6 w-6 text-[#245B66]" />
                  <span className="mt-2 text-xs font-medium text-[#245B66]">
                    {uploading ? "Uploading..." : "Select Resume File"}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => handleResumeUpload(e, "resume")}
                  />
                </label>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Upload Optional Certificates (WSET, IBD, etc.)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#B69B70]/60 bg-[#F8F6F0]/60 p-6 text-center hover:bg-[#F0EFF8]/60">
                  <Upload className="h-6 w-6 text-[#B69B70]" />
                  <span className="mt-2 text-xs font-medium text-[#7A623C]">
                    {uploading ? "Uploading..." : "Select Certificate"}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => handleResumeUpload(e, "certificate")}
                  />
                </label>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Uploaded Documents</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {resumes.length === 0 ? (
                <p className="text-sm text-[#526062]">
                  No documents uploaded yet.
                </p>
              ) : (
                resumes.map((file) => (
                  <div
                    key={file.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E8E7] p-4"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#222B2D]">
                        {file.file_name}
                      </p>
                      <p className="text-xs text-[#6B797B]">
                        {file.document_type.toUpperCase()} · Uploaded{" "}
                        {formatDate(file.created_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openSignedDocument(file.storage_path)}
                      >
                        <Download className="h-3.5 w-3.5" />
                        Signed Preview
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteDocument(file)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* IN-DASHBOARD JOBS & APPLY */}
      {activeTab === "jobs" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-light text-[#222B2D]">
                Open Industry Jobs
              </h1>
              <p className="text-sm text-[#526062]">
                Apply directly with a selected or newly uploaded resume without
                leaving your candidate workspace.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E5E8E7] bg-white p-4 sm:grid-cols-2">
            <Input
              value={jobSearch}
              onChange={(e) => setJobSearch(e.target.value)}
              placeholder="Search title, company, or location..."
            />
            <Select
              value={jobSegmentFilter}
              onChange={(e) => setJobSegmentFilter(e.target.value)}
            >
              <option value="all">All Alcobev Segments</option>
              {INDUSTRY_SEGMENTS.map((s) => (
                <option key={s.slug} value={s.title}>
                  {s.title}
                </option>
              ))}
            </Select>
          </div>

          {(() => {
            const filteredJobs = initialOpenJobs.filter((j) => {
              const segOk =
                jobSegmentFilter === "all" ||
                j.industry_segment === jobSegmentFilter;
              const q = jobSearch.trim().toLowerCase();
              const qOk =
                !q ||
                j.title.toLowerCase().includes(q) ||
                j.company_name.toLowerCase().includes(q) ||
                j.location.toLowerCase().includes(q);
              return segOk && qOk;
            });

            if (filteredJobs.length === 0) {
              return (
                <Card>
                  <CardContent className="py-12 text-center text-sm text-[#526062]">
                    No open jobs match your filters right now.
                  </CardContent>
                </Card>
              );
            }

            const activeJob =
              filteredJobs.find((j) => j.id === selectedJob?.id) ??
              filteredJobs[0];
            const existingApp = applications.find(
              (a) => a.job_id === activeJob.id
            );
            const resumeOptions = resumes.filter(
              (r) => r.document_type === "resume"
            );

            return (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-5">
                  {filteredJobs.map((job) => {
                    const isSelected = job.id === activeJob.id;
                    const applied = applications.some(
                      (a) => a.job_id === job.id
                    );
                    return (
                      <button
                        key={job.id}
                        type="button"
                        onClick={() => setSelectedJob(job)}
                        className={`w-full rounded-2xl border p-5 text-left transition-all cursor-pointer ${
                          isSelected
                            ? "border-[#245B66] bg-[#F0EFF8]/70 shadow-xs"
                            : "border-[#E5E8E7] bg-white hover:border-[#397B86]/50"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="lavender">
                            {job.industry_segment}
                          </Badge>
                          {applied && <Badge variant="success">Applied</Badge>}
                        </div>
                        <h3 className="mt-3 font-display text-lg font-medium text-[#222B2D]">
                          {job.title}
                        </h3>
                        <p className="mt-1 text-xs font-medium text-[#397B86]">
                          {job.company_name}
                        </p>
                        <p className="mt-1 text-xs text-[#526062]">
                          {job.location} · {job.experience_required} ·{" "}
                          {job.employment_type}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <Card className="lg:col-span-7">
                  <CardHeader>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="lavender">
                        {activeJob.industry_segment}
                      </Badge>
                      {activeJob.functional_role && (
                        <Badge variant="ivory">
                          {activeJob.functional_role}
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="mt-2 text-2xl font-light">
                      {activeJob.title}
                    </CardTitle>
                    <CardDescription>
                      {activeJob.company_name} · {activeJob.location} ·{" "}
                      {activeJob.experience_required} ·{" "}
                      {activeJob.employment_type}
                      {activeJob.compensation_range
                        ? ` · ${activeJob.compensation_range}`
                        : ""}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-[#397B86]">
                        Role Description
                      </h4>
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#384547]">
                        {activeJob.description}
                      </p>
                    </div>

                    {activeJob.responsibilities &&
                      activeJob.responsibilities.length > 0 && (
                        <div>
                          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#397B86]">
                            Responsibilities
                          </h4>
                          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#384547]">
                            {activeJob.responsibilities.map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                    {activeJob.requirements &&
                      activeJob.requirements.length > 0 && (
                        <div>
                          <h4 className="text-xs font-semibold uppercase tracking-wider text-[#397B86]">
                            Requirements
                          </h4>
                          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#384547]">
                            {activeJob.requirements.map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                    <div className="border-t border-[#E5E8E7] pt-5 space-y-4">
                      {existingApp ? (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-900">
                          <p className="font-medium">
                            Application Status:{" "}
                            <span className="capitalize">
                              {existingApp.status}
                            </span>
                          </p>
                          {existingApp.resume_files?.file_name && (
                            <p className="mt-1 text-xs">
                              Resume attached:{" "}
                              {existingApp.resume_files.file_name}
                            </p>
                          )}
                        </div>
                      ) : (
                        <>
                          <div className="space-y-2">
                            <Label>Choose Resume for This Application</Label>
                            <Select
                              value={applyResumeId}
                              onChange={(e) => setApplyResumeId(e.target.value)}
                            >
                              <option value="">
                                {resumeOptions.length === 0
                                  ? "No resumes uploaded yet — upload below"
                                  : "Select an uploaded resume"}
                              </option>
                              {resumeOptions.map((r) => (
                                <option key={r.id} value={r.id}>
                                  {r.file_name}
                                </option>
                              ))}
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <Label>Or Upload a New Resume (PDF/DOCX)</Label>
                            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#397B86]/50 bg-[#F8F6F0]/60 px-4 py-3 text-xs font-medium text-[#245B66] hover:bg-[#F0EFF8]/60">
                              <Upload className="h-4 w-4" />
                              {uploading
                                ? "Uploading resume..."
                                : "Upload Resume to Your Private Vault"}
                              <input
                                type="file"
                                accept=".pdf,.doc,.docx"
                                className="hidden"
                                disabled={uploading}
                                onChange={(e) =>
                                  handleResumeUpload(e, "resume")
                                }
                              />
                            </label>
                          </div>

                          <div className="space-y-2">
                            <Label>Cover Note (Optional)</Label>
                            <Textarea
                              value={applyCoverNote}
                              onChange={(e) =>
                                setApplyCoverNote(e.target.value)
                              }
                              placeholder="Highlight relevant Alcobev segments, territories, or channels..."
                            />
                          </div>

                          <Button
                            type="button"
                            disabled={
                              applyingJobId === activeJob.id || uploading
                            }
                            onClick={() => applyToJob(activeJob)}
                          >
                            {applyingJobId === activeJob.id && (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            )}
                            Apply for This Opportunity
                          </Button>
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            );
          })()}
        </div>
      )}

      {/* JOB APPLICATIONS */}
      {activeTab === "applications" && (
        <div className="space-y-6">
          <h1 className="font-display text-2xl font-light text-[#222B2D]">
            My Job Applications
          </h1>

          {applications.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-sm text-[#526062]">
                  You have not applied to any opportunities yet.
                </p>
                <Button
                  type="button"
                  onClick={() => setActiveTab("jobs")}
                  className="mt-4 inline-flex rounded-full bg-[#245B66] px-6 py-2.5 text-xs font-medium text-white"
                >
                  Browse Open Jobs
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {applications.map((app) => (
                <Card key={app.id}>
                  <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
                    <div>
                      <Badge variant="lavender">
                        {app.jobs?.industry_segment || "Alcobev"}
                      </Badge>
                      <h3 className="mt-2 font-display text-lg font-medium text-[#222B2D]">
                        {app.jobs?.title || "Opportunity"}
                      </h3>
                      <p className="text-sm text-[#526062]">
                        {app.jobs?.company_name} · {app.jobs?.location}
                      </p>
                      <p className="mt-1 text-xs text-[#6B797B]">
                        Applied {formatDate(app.created_at)}
                        {app.resume_files?.file_name
                          ? ` · Resume: ${app.resume_files.file_name}`
                          : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge
                        variant={
                          app.status === "withdrawn"
                            ? "outline"
                            : app.status === "shortlisted" ||
                              app.status === "offered"
                            ? "success"
                            : "ivory"
                        }
                      >
                        {app.status}
                      </Badge>
                      {app.status !== "withdrawn" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => withdrawApplication(app.id)}
                        >
                          Withdraw
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SAVED OPPORTUNITIES */}
      {activeTab === "saved" && (
        <div className="space-y-6">
          <h1 className="font-display text-2xl font-light text-[#222B2D]">
            Saved Opportunities
          </h1>

          {savedJobs.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-sm text-[#526062]">
                Save roles from the Opportunities directory to review them
                later.
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {savedJobs.map((saved) => (
                <Card key={saved.id}>
                  <CardContent className="p-6 space-y-3">
                    <h3 className="font-display text-lg font-medium text-[#222B2D]">
                      {saved.jobs?.title || "Saved Role"}
                    </h3>
                    <p className="text-sm text-[#526062]">
                      {saved.jobs?.company_name} · {saved.jobs?.location}
                    </p>
                    <div className="flex gap-2">
                      {saved.jobs && (
                        <Button
                          size="sm"
                          onClick={() => {
                            setSelectedJob(saved.jobs ?? null);
                            setActiveTab("jobs");
                          }}
                        >
                          View in Jobs
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeSavedJob(saved.id)}
                      >
                        Remove
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* CONTACT PERMISSION REQUESTS */}
      {activeTab === "requests" && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-light text-[#222B2D]">
              Contact Permission Requests
            </h1>
            <p className="text-sm text-[#526062]">
              No employer or recruitment partner sees your private contact
              details until you approve their request.
            </p>
          </div>

          {contactRequests.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-sm text-[#526062]">
                No contact permission requests received yet.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {contactRequests.map((req) => (
                <Card key={req.id}>
                  <CardContent className="flex flex-wrap items-start justify-between gap-4 p-6">
                    <div className="space-y-1.5 max-w-2xl">
                      <div className="flex items-center gap-2">
                        <Badge variant="lavender">{req.requester_role}</Badge>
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
                      </div>
                      <h3 className="font-display text-lg font-medium text-[#222B2D]">
                        {req.requester_organisation} — {req.purpose}
                      </h3>
                      {req.message && (
                        <p className="text-sm text-[#526062]">{req.message}</p>
                      )}
                      <p className="text-xs text-[#6B797B]">
                        Requested {formatDate(req.created_at)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {req.status === "pending" && (
                        <>
                          <Button
                            size="sm"
                            onClick={() =>
                              respondContactRequest(req.id, "approved")
                            }
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approve Sharing
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              respondContactRequest(req.id, "declined")
                            }
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Decline
                          </Button>
                        </>
                      )}
                      {req.status === "approved" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            respondContactRequest(req.id, "revoked")
                          }
                        >
                          Revoke Access
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PRIVACY & CONSENT CONTROLS */}
      {activeTab === "privacy" && (
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl font-light text-[#222B2D]">
              Privacy &amp; Consent Governance
            </h1>
            <p className="text-sm text-[#526062]">
              Grant or withdraw consent at any time. All consent updates take
              effect immediately across discovery and outreach.
            </p>
          </div>

          <div className="space-y-4">
            {[
              {
                type: "recruitment_communication" as const,
                title: "Recruitment Communication Consent",
                desc: "Receive notifications about relevant Indian Alcobev roles and status updates.",
                granted: isConsentGranted(
                  "recruitment_communication",
                  profile.recruitment_comm_consent
                ),
              },
              {
                type: "information_sharing" as const,
                title: "Candidate Information Sharing Consent",
                desc: "Allow approved employers and partners to view your contact details once you approve a contact request.",
                granted: isConsentGranted(
                  "information_sharing",
                  profile.info_sharing_consent
                ),
              },
              {
                type: "ai_screening_opt_in" as const,
                title: "Future AI Screening Assistant (Explicit Opt-In)",
                desc: "Optional participation in transparent, human-reviewed AI screening interviews in future phases.",
                granted: isConsentGranted("ai_screening_opt_in", false),
              },
            ].map((item) => (
              <Card key={item.type}>
                <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
                  <div className="max-w-xl">
                    <h3 className="font-display text-base font-medium text-[#222B2D]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#526062]">
                      {item.desc}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={item.granted ? "success" : "outline"}>
                      {item.granted ? "Granted" : "Withdrawn / Off"}
                    </Badge>
                    <Button
                      size="sm"
                      variant={item.granted ? "outline" : "default"}
                      onClick={() =>
                        updateConsentSetting(item.type, !item.granted)
                      }
                    >
                      {item.granted ? "Withdraw Consent" : "Grant Consent"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* ACCOUNT SETTINGS */}
      {activeTab === "settings" && (
        <Card>
          <CardHeader>
            <CardTitle>Account Settings</CardTitle>
            <CardDescription>
              Signed in as {userEmail}. Use Forgot Password on the login screen
              to rotate your password securely.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl bg-[#F8F6F0] p-4 text-xs text-[#4C5A5C]">
              Account ID: <code>{userId}</code>
            </div>
            <Link
              href="/forgot-password"
              className="inline-flex rounded-full border border-[#245B66]/30 px-5 py-2 text-xs font-medium text-[#245B66]"
            >
              Request Password Reset Email
            </Link>
          </CardContent>
        </Card>
      )}
    </DashboardShell>
  );
}
