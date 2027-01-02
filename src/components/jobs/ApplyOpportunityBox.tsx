"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ArrowRight,
  Loader2,
  AlertCircle,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ApplyOpportunityBoxProps {
  jobId: string;
  jobTitle: string;
}

const MAX_SIZE_BYTES = 4 * 1024 * 1024;

export function ApplyOpportunityBox({
  jobId,
  jobTitle,
}: ApplyOpportunityBoxProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [applied, setApplied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setError(null);
    if (file && file.size > MAX_SIZE_BYTES) {
      setError("Resume file must be 4 MB or smaller.");
      setResumeFile(null);
      e.target.value = "";
      return;
    }
    setResumeFile(file);
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!resumeFile) {
      setError("Please upload your resume (PDF, DOC, or DOCX, max 4 MB).");
      return;
    }

    if (!consent) {
      setError("Please confirm your consent before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("jobId", jobId);
      formData.append("fullName", fullName.trim());
      formData.append("email", email.trim());
      formData.append("mobile", mobile.trim());
      formData.append("consent", String(consent));
      formData.append("website_url", honeypot);
      formData.append("resume", resumeFile);

      const res = await fetch("/api/jobs/apply", {
        method: "POST",
        body: formData,
      });

      const payload = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        throw new Error(
          payload.error || "Unable to submit your application right now."
        );
      }

      setApplied(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit your application. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (applied) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          <div>
            <h3 className="font-display text-lg font-medium text-emerald-950">
              Application Submitted
            </h3>
            <p className="mt-1 text-sm text-emerald-900/80">
              Thank you, <strong>{fullName}</strong>. Your application and
              resume for <strong>{jobTitle}</strong> have been securely
              delivered to the hiring organisation.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      id="apply-form"
      onSubmit={handleApply}
      className="scroll-mt-28 space-y-5 rounded-2xl border border-[#E5E8E7] bg-[#F8F6F0]/70 p-6 sm:p-8"
    >
      <div>
        <h3 className="font-display text-xl font-medium text-[#222B2D]">
          Apply for {jobTitle}
        </h3>
        <p className="mt-1 text-xs text-[#526062]">
          No account required. Your resume is stored privately and shared only
          with the verified hiring organisation for this role.
        </p>
      </div>

      {/* Honeypot field hidden from human users */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website_url">Company Website</label>
        <input
          id="website_url"
          name="website_url"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="fullName">Full Name *</Label>
          <Input
            id="fullName"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Aarav Mehta"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email Address *</Label>
          <Input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="mobile">Mobile Number *</Label>
          <Input
            id="mobile"
            type="tel"
            required
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            placeholder="+91 98XXXXXXXX"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="resume">
          Resume (PDF, DOC, or DOCX — Max 4 MB) *
        </Label>
        <label
          htmlFor="resume"
          className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-[#397B86]/50 bg-white px-4 py-3 text-xs text-[#245B66] hover:bg-[#F0EFF8]/50"
        >
          <span className="flex items-center gap-2 truncate font-medium">
            <Upload className="h-4 w-4 shrink-0" />
            {resumeFile
              ? `${resumeFile.name} (${(resumeFile.size / 1024).toFixed(0)} KB)`
              : "Choose PDF, DOC, or DOCX file"}
          </span>
          <span className="shrink-0 rounded-full bg-[#F0EFF8] px-3 py-1 text-[11px] font-semibold">
            Browse
          </span>
          <input
            id="resume"
            type="file"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="hidden"
            onChange={handleFileChange}
          />
        </label>
      </div>

      <label className="flex items-start gap-3 rounded-xl border border-[#E5E8E7] bg-white p-4 text-xs leading-relaxed text-[#4C5A5C] cursor-pointer">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5"
          required
        />
        <span>
          I consent to Allchovine securely storing my resume and sharing my
          application details with the verified hiring organisation for{" "}
          <strong>{jobTitle}</strong>.
        </span>
      </label>

      {error && (
        <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <Button type="submit" disabled={submitting} size="lg">
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting Application...
          </>
        ) : (
          <>
            Submit Application
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </Button>
    </form>
  );
}
