/**
 * ALCOIVIA AI-Ready Architecture Interfaces (Phase 2/3 Expansion)
 * Principle: AI assists with intelligence, matching, and summaries.
 * AI MUST NEVER automatically reject candidates; final review remains human.
 */

export interface ExtractedResumeProfile {
  headline?: string;
  summary?: string;
  skills: string[];
  industrySegments: string[];
  salesChannels: string[];
  workExperience: {
    organisationName: string;
    designation: string;
    industrySegment?: string;
    startDate?: string;
    endDate?: string;
    isCurrent?: boolean;
  }[];
  suggestedConfidence: number;
}

export interface ResumeIntelligenceProvider {
  readonly providerName: string;
  parseResume(input: {
    storageBucket: string;
    storagePath: string;
    mimeType: string;
  }): Promise<ExtractedResumeProfile>;
}

export interface MatchScoreBreakdown {
  overallScore: number; // 0-100, informational only — never auto-rejects
  dimensions: {
    experienceCompatibility: number;
    functionalRoleMatch: number;
    industrySegmentMatch: number;
    locationCompatibility: number;
    salaryCompatibility: number;
  };
  explanation: string[];
  requiresHumanReview: true;
}

export interface TalentMatchingProvider {
  readonly providerName: string;
  scoreCandidateForJob(input: {
    candidateUserId: string;
    jobId: string;
  }): Promise<MatchScoreBreakdown>;
}

export interface RecruitmentAssistantProvider {
  readonly providerName: string;
  summarizeApplication(input: {
    applicationId: string;
  }): Promise<{ summary: string; highlights: string[] }>;
  explainJobForCandidate(input: {
    jobId: string;
    candidateUserId: string;
  }): Promise<{ explanation: string; profileGaps: string[] }>;
}

export interface VoiceScreeningSessionRequest {
  candidateUserId: string;
  jobId: string;
  explicitOptInVerified: boolean;
  predefinedQuestions: string[];
}

export interface VoiceScreeningSummary {
  sessionId: string;
  transparentAiDisclosureDelivered: true;
  transcriptSummary: string;
  humanReviewRequired: true;
  createdAt: string;
}

export interface AiVoiceRecruiterProvider {
  readonly providerName: string;
  scheduleScreeningCall(
    input: VoiceScreeningSessionRequest
  ): Promise<{ scheduled: boolean; reason?: string; sessionId?: string }>;
  getCallSummary(sessionId: string): Promise<VoiceScreeningSummary | null>;
}
