"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, ArrowRight, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

interface ApplyOpportunityBoxProps {
  jobId: string;
  jobTitle: string;
  jobSlug: string;
  isLoggedIn: boolean;
  userRole: string | null;
  alreadyApplied: boolean;
}

export function ApplyOpportunityBox({
  jobId,
  jobTitle,
  jobSlug,
  isLoggedIn,
  userRole,
  alreadyApplied: initialApplied,
}: ApplyOpportunityBoxProps) {
  const router = useRouter();
  const [coverNote, setCoverNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [applied, setApplied] = useState(initialApplied);
  const [error, setError] = useState<string | null>(null);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push(`/login?redirectTo=/jobs/${jobSlug}`);
        return;
      }

      const { error: insertError } = await supabase.from("applications").insert({
        job_id: jobId,
        candidate_user_id: user.id,
        cover_note: coverNote.trim() || null,
        status: "submitted",
      });

      if (insertError) {
        if (insertError.code === "23505") {
          setApplied(true);
          return;
        }
        throw insertError;
      }

      setApplied(true);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit application. Please ensure your candidate profile is set up."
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
              Your interest in <strong>{jobTitle}</strong> has been recorded.
              Track updates in your candidate dashboard.
            </p>
            <Link
              href="/candidate/dashboard"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-800 hover:underline"
            >
              View in Candidate Dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="rounded-2xl border border-[#E5DEC9] bg-[#F8F6F0] p-6">
        <h3 className="font-display text-lg font-medium text-[#222B2D]">
          Ready to apply for this opportunity?
        </h3>
        <p className="mt-2 text-sm text-[#526062]">
          Sign in or join ALCOIVIA as a candidate to submit your application
          confidentially with controlled profile sharing.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href={`/login?redirectTo=${encodeURIComponent(`/jobs/${jobSlug}`)}`}
            className="inline-flex items-center gap-2 rounded-full bg-[#245B66] px-6 py-2.5 text-xs font-medium uppercase tracking-wider text-white hover:bg-[#1C4952]"
          >
            Login to Apply
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/register?role=candidate"
            className="inline-flex items-center rounded-full border border-[#245B66]/30 bg-white px-6 py-2.5 text-xs font-medium uppercase tracking-wider text-[#245B66] hover:bg-[#245B66]/5"
          >
            Join as Candidate
          </Link>
        </div>
      </div>
    );
  }

  if (userRole && userRole !== "candidate") {
    return (
      <div className="rounded-2xl border border-[#E5E8E7] bg-[#F8F6F0] p-6 text-sm text-[#4C5A5C]">
        You are signed in as <strong>{userRole}</strong>. Switch to or
        register a candidate account to apply for opportunities.
      </div>
    );
  }

  return (
    <form
      onSubmit={handleApply}
      className="rounded-2xl border border-[#E5E8E7] bg-[#F8F6F0]/70 p-6 space-y-4"
    >
      <h3 className="font-display text-lg font-medium text-[#222B2D]">
        Apply for {jobTitle}
      </h3>
      <div className="space-y-2">
        <Label htmlFor="coverNote">
          Relevant Alcobev Context / Cover Note (Optional)
        </Label>
        <Textarea
          id="coverNote"
          value={coverNote}
          onChange={(e) => setCoverNote(e.target.value)}
          placeholder="Highlight your territory, channel expertise (GT / HoReCa / MT / CSD), or segment leadership..."
        />
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting...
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
