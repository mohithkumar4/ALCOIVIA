export type AppRole = "candidate" | "employer" | "partner" | "admin";

export type VerificationStatus =
  | "pending"
  | "under_review"
  | "verified"
  | "rejected";

export type JobStatus = "draft" | "open" | "paused" | "closed";

export type ApplicationStatus =
  | "submitted"
  | "shortlisted"
  | "interviewing"
  | "offered"
  | "withdrawn"
  | "declined";

export type ConsentRequestStatus =
  | "pending"
  | "approved"
  | "declined"
  | "revoked";

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  avatar_path: string | null;
  active_role: AppRole;
  created_at: string;
  updated_at: string;
}

export interface UserRoleRow {
  id: string;
  user_id: string;
  role: AppRole;
  assigned_by: string | null;
  created_at: string;
}

export interface CandidateProfile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  mobile_number: string | null;
  city: string | null;
  state: string | null;
  current_designation: string | null;
  total_experience_years: number | null;
  functional_role: string | null;
  industry_segment: string | null;
  product_expertise: string | null;
  sales_channel_expertise: string[] | null;
  education: string | null;
  current_ctc_lpa: number | null;
  expected_ctc_lpa: number | null;
  notice_period: string | null;
  employment_status: string | null;
  preferred_locations: string[] | null;
  relocation_preference: string | null;
  headline: string | null;
  summary: string | null;
  profile_visibility: "private" | "network_anonymized" | "consent_only";
  recruitment_comm_consent: boolean;
  info_sharing_consent: boolean;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface DiscoverableCandidate {
  id: string;
  user_id: string;
  full_name: string | null;
  email: string | null;
  mobile_number: string | null;
  city: string | null;
  state: string | null;
  current_designation: string | null;
  total_experience_years: number | null;
  functional_role: string | null;
  industry_segment: string | null;
  product_expertise: string | null;
  sales_channel_expertise: string[] | null;
  education: string | null;
  notice_period: string | null;
  employment_status: string | null;
  preferred_locations: string[] | null;
  relocation_preference: string | null;
  profile_visibility: "private" | "network_anonymized" | "consent_only";
  created_at: string;
  updated_at: string;
}

export interface Company {
  id: string;
  owner_user_id: string;
  company_name: string;
  slug: string;
  industry_segment: string | null;
  headquarters_city: string | null;
  headquarters_state: string | null;
  website: string | null;
  description: string | null;
  company_size: string | null;
  gst_or_registration_number: string | null;
  verification_status: VerificationStatus;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface EmployerProfile {
  id: string;
  user_id: string;
  company_id: string | null;
  designation: string | null;
  department: string | null;
  work_email: string | null;
  phone: string | null;
  verification_status: VerificationStatus;
  created_at: string;
  updated_at: string;
}

export interface PartnerProfile {
  id: string;
  user_id: string;
  consultancy_name: string;
  slug: string;
  city: string | null;
  state: string | null;
  website: string | null;
  specialization_segments: string[] | null;
  years_in_operation: number | null;
  team_size: string | null;
  registration_number: string | null;
  bio: string | null;
  verification_status: VerificationStatus;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Job {
  id: string;
  slug: string;
  company_id: string | null;
  posted_by_user_id: string;
  partner_id: string | null;
  title: string;
  company_name: string;
  location: string;
  industry_segment: string;
  functional_role: string | null;
  experience_required: string;
  employment_type: string;
  compensation_range: string | null;
  description: string;
  responsibilities: string[] | null;
  requirements: string[] | null;
  status: JobStatus;
  is_featured: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Application {
  id: string;
  job_id: string;
  candidate_user_id: string;
  cover_note: string | null;
  resume_file_id: string | null;
  status: ApplicationStatus;
  created_at: string;
  updated_at: string;
  jobs?: Job;
  resume_files?: ResumeFile | null;
}

export interface GuestApplication {
  id: string;
  job_id: string;
  full_name: string;
  email: string;
  mobile_number: string;
  resume_storage_path: string;
  resume_file_name: string;
  resume_mime_type: string | null;
  resume_size_bytes: number | null;
  consent_given: boolean;
  status: ApplicationStatus;
  created_at: string;
  updated_at: string;
  jobs?: Job;
}

export interface WorkExperience {
  id: string;
  candidate_user_id: string;
  organisation_name: string;
  designation: string;
  industry_segment: string | null;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  description: string | null;
  created_at: string;
}

export interface ResumeFile {
  id: string;
  user_id: string;
  file_name: string;
  storage_path: string;
  mime_type: string | null;
  file_size_bytes: number | null;
  document_type: "resume" | "certificate";
  is_primary: boolean;
  created_at: string;
}

export interface HiringMandate {
  id: string;
  partner_user_id: string;
  client_company_name: string;
  mandate_title: string;
  industry_segment: string;
  functional_role: string | null;
  location: string;
  experience_band: string | null;
  status: "active" | "on_hold" | "closed";
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Shortlist {
  id: string;
  owner_user_id: string;
  owner_role: "employer" | "partner";
  candidate_user_id: string;
  job_id: string | null;
  mandate_id: string | null;
  stage: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContactRequest {
  id: string;
  requester_user_id: string;
  requester_role: "employer" | "partner";
  requester_organisation: string;
  candidate_user_id: string;
  job_id: string | null;
  purpose: string;
  message: string | null;
  status: ConsentRequestStatus;
  responded_at: string | null;
  created_at: string;
}

export interface CandidateConsent {
  id: string;
  candidate_user_id: string;
  consent_type:
    | "profile_visibility"
    | "recruitment_communication"
    | "information_sharing"
    | "ai_screening_opt_in";
  granted: boolean;
  granted_at: string | null;
  withdrawn_at: string | null;
  notes: string | null;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  body: string;
  category: string;
  is_read: boolean;
  action_url: string | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  actor_user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}
