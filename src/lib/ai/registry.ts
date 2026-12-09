import type {
  ResumeIntelligenceProvider,
  TalentMatchingProvider,
  RecruitmentAssistantProvider,
  AiVoiceRecruiterProvider,
} from "./types";

/**
 * Pluggable AI Service Registry.
 * Phase 1 MVP keeps AI providers unconfigured (null) until explicitly enabled
 * with production keys, ensuring zero fabricated AI output.
 */
export interface AlcoiviaAiRegistry {
  resumeIntelligence: ResumeIntelligenceProvider | null;
  talentMatching: TalentMatchingProvider | null;
  recruitmentAssistant: RecruitmentAssistantProvider | null;
  voiceRecruiter: AiVoiceRecruiterProvider | null;
}

export const aiRegistry: AlcoiviaAiRegistry = {
  resumeIntelligence: null,
  talentMatching: null,
  recruitmentAssistant: null,
  voiceRecruiter: null,
};

export function getAiCapabilityStatus() {
  return {
    resumeIntelligenceEnabled: Boolean(aiRegistry.resumeIntelligence),
    talentMatchingEnabled: Boolean(aiRegistry.talentMatching),
    recruitmentAssistantEnabled: Boolean(aiRegistry.recruitmentAssistant),
    voiceRecruiterEnabled: Boolean(aiRegistry.voiceRecruiter),
  };
}
