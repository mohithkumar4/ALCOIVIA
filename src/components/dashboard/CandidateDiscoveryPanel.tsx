"use client";

import React, { useState } from "react";
import {
  Search,
  MapPin,
  Briefcase,
  BookmarkPlus,
  Send,
  ShieldCheck,
  CheckCircle2,
  Loader2,
  Lock,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { INDUSTRY_SEGMENTS, FUNCTIONAL_ROLES } from "@/lib/constants/alcobev";
import { createClient } from "@/lib/supabase/client";
import type { CandidateProfile, ContactRequest } from "@/types/database";

interface CandidateDiscoveryPanelProps {
  viewerRole: "employer" | "partner";
  viewerUserId: string;
  organisationName: string;
  isVerified: boolean;
  candidates: CandidateProfile[];
  sentRequests: ContactRequest[];
  shortlistedCandidateIds: string[];
  onRefresh: () => Promise<void>;
}

export function CandidateDiscoveryPanel({
  viewerRole,
  viewerUserId,
  organisationName,
  isVerified,
  candidates,
  sentRequests,
  shortlistedCandidateIds,
  onRefresh,
}: CandidateDiscoveryPanelProps) {
  const [search, setSearch] = useState("");
  const [segmentFilter, setSegmentFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [requestTarget, setRequestTarget] = useState<CandidateProfile | null>(
    null
  );
  const [requestPurpose, setRequestPurpose] = useState("");
  const [requestMessage, setRequestMessage] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = candidates.filter((c) => {
    const matchesSegment =
      segmentFilter === "all" || c.industry_segment === segmentFilter;
    const matchesRole =
      roleFilter === "all" || c.functional_role === roleFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (c.current_designation ?? "").toLowerCase().includes(q) ||
      (c.city ?? "").toLowerCase().includes(q) ||
      (c.state ?? "").toLowerCase().includes(q) ||
      (c.product_expertise ?? "").toLowerCase().includes(q) ||
      (c.headline ?? "").toLowerCase().includes(q);
    return matchesSegment && matchesRole && matchesSearch;
  });

  const getRequestForCandidate = (candidateUserId: string) =>
    sentRequests.find((r) => r.candidate_user_id === candidateUserId);

  const handleShortlist = async (candidate: CandidateProfile) => {
    setBusyId(candidate.user_id);
    setFeedback(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("shortlists").insert({
        owner_user_id: viewerUserId,
        owner_role: viewerRole,
        candidate_user_id: candidate.user_id,
        stage: "Shortlisted",
      });

      if (error && error.code !== "23505") {
        throw error;
      }

      setFeedback("Candidate added to your shortlist.");
      await onRefresh();
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : "Could not shortlist candidate."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleSendConsentRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestTarget) return;
    setBusyId(requestTarget.user_id);
    setFeedback(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.from("contact_requests").insert({
        requester_user_id: viewerUserId,
        requester_role: viewerRole,
        requester_organisation:
          organisationName ||
          (viewerRole === "employer"
            ? "Verified Employer"
            : "Verified Recruitment Partner"),
        candidate_user_id: requestTarget.user_id,
        purpose: requestPurpose.trim() || "Leadership Role Discussion",
        message: requestMessage.trim() || null,
        status: "pending",
      });

      if (error) throw error;

      await supabase.from("notifications").insert({
        user_id: requestTarget.user_id,
        title: "New Contact Permission Request",
        body: `${organisationName || "An organisation"} requested access to connect regarding ${
          requestPurpose.trim() || "an industry opportunity"
        }.`,
        category: "consent",
        action_url: "/candidate/dashboard",
      });

      setRequestTarget(null);
      setRequestPurpose("");
      setRequestMessage("");
      setFeedback("Consent request sent to candidate.");
      await onRefresh();
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : "Failed to send contact request."
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {!isVerified && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-900">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <p className="font-medium">Verification Pending</p>
            <p className="mt-0.5 text-xs text-amber-800/90">
              Complete your organisation profile so an ALCOIVIA administrator can
              verify your account. Verified accounts unlock direct candidate
              contact requests.
            </p>
          </div>
        </div>
      )}

      {feedback && (
        <div className="rounded-xl border border-[#397B86]/30 bg-[#F0EFF8] px-4 py-3 text-xs font-medium text-[#245B66]">
          {feedback}
        </div>
      )}

      {/* Search & Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E5E8E7] bg-white p-4 md:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#7A888A]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Designation, city, product expertise..."
            className="pl-10"
          />
        </div>
        <Select
          value={segmentFilter}
          onChange={(e) => setSegmentFilter(e.target.value)}
        >
          <option value="all">All Alcobev Segments</option>
          {INDUSTRY_SEGMENTS.map((s) => (
            <option key={s.slug} value={s.title}>
              {s.title}
            </option>
          ))}
        </Select>
        <Select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="all">All Functional Roles</option>
          {FUNCTIONAL_ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </Select>
      </div>

      {/* Contact Request Modal Inline Box */}
      {requestTarget && (
        <Card className="border-[#245B66] bg-[#F0EFF8]/60">
          <CardHeader>
            <CardTitle className="text-base">
              Request Contact Permission —{" "}
              {requestTarget.current_designation || "Alcobev Specialist"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSendConsentRequest} className="space-y-4">
              <Input
                required
                value={requestPurpose}
                onChange={(e) => setRequestPurpose(e.target.value)}
                placeholder="Role / mandate title (e.g. State Head — Maharashtra Spirits)"
              />
              <Textarea
                value={requestMessage}
                onChange={(e) => setRequestMessage(e.target.value)}
                placeholder="Share brief context so the candidate can make an informed consent decision..."
              />
              <div className="flex flex-wrap gap-3">
                <Button
                  type="submit"
                  disabled={busyId === requestTarget.user_id}
                >
                  {busyId === requestTarget.user_id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Send Consent Request
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setRequestTarget(null)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Candidate Cards */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-[#526062]">
            No discoverable candidate profiles match your current filters.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filtered.map((c) => {
            const req = getRequestForCandidate(c.user_id);
            const approved = req?.status === "approved";
            const pending = req?.status === "pending";
            const isShortlisted = shortlistedCandidateIds.includes(c.user_id);

            return (
              <Card key={c.id} className="flex flex-col justify-between">
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="lavender">
                      {c.industry_segment || "Alcobev Professional"}
                    </Badge>
                    {approved ? (
                      <Badge variant="success">Consent Approved</Badge>
                    ) : pending ? (
                      <Badge variant="warning">Consent Pending</Badge>
                    ) : (
                      <Badge variant="outline">Anonymised Profile</Badge>
                    )}
                  </div>

                  <CardTitle className="mt-3">
                    {approved
                      ? c.full_name || "Verified Candidate"
                      : c.current_designation || "Alcobev Specialist"}
                  </CardTitle>
                  {approved && c.current_designation && (
                    <p className="text-xs font-medium text-[#397B86]">
                      {c.current_designation}
                    </p>
                  )}
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-2 text-xs text-[#4C5A5C]">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#B69B70]" />
                      {c.city || "India"}
                      {c.state ? `, ${c.state}` : ""}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Briefcase className="h-3.5 w-3.5 text-[#B69B70]" />
                      {c.total_experience_years
                        ? `${c.total_experience_years} yrs exp`
                        : "Experience on profile"}
                    </span>
                  </div>

                  {c.functional_role && (
                    <p className="text-xs text-[#526062]">
                      <strong>Function:</strong> {c.functional_role}
                    </p>
                  )}

                  {c.notice_period && (
                    <p className="text-xs text-[#526062]">
                      <strong>Notice Period:</strong> {c.notice_period}
                    </p>
                  )}

                  {approved ? (
                    <div className="rounded-xl bg-emerald-50/70 p-3 text-xs text-emerald-900 space-y-1">
                      <p className="flex items-center gap-1.5 font-semibold">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Approved Contact Details
                      </p>
                      <p>Email: {c.email}</p>
                      {c.mobile_number && <p>Mobile: {c.mobile_number}</p>}
                    </div>
                  ) : (
                    <p className="text-[11px] italic text-[#7A888A]">
                      Name, email, and mobile remain hidden until candidate
                      approves contact permission.
                    </p>
                  )}

                  <div className="flex flex-wrap gap-2 pt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isShortlisted || busyId === c.user_id}
                      onClick={() => handleShortlist(c)}
                    >
                      {isShortlisted ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                          Shortlisted
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="h-3.5 w-3.5" />
                          Shortlist
                        </>
                      )}
                    </Button>

                    {!approved && !pending && (
                      <Button
                        size="sm"
                        disabled={!isVerified}
                        onClick={() => setRequestTarget(c)}
                      >
                        <Send className="h-3.5 w-3.5" />
                        Request Consent
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
