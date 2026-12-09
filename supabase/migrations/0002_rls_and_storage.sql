-- ALCOIVIA Phase 1 Row Level Security & Private Storage Buckets
-- Safely re-runnable (idempotent): preserves tables, user data, and RLS protections.

-- Enable RLS across all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidate_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partner_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidate_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.industry_expertise ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resume_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hiring_mandates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shortlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.candidate_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Guard triggers: prevent non-admins from escalating verification_status or active_role to admin
CREATE OR REPLACE FUNCTION public.guard_profile_role_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.active_role IS DISTINCT FROM OLD.active_role THEN
    IF NOT public.is_admin(auth.uid()) AND NOT public.has_role(auth.uid(), NEW.active_role) THEN
      RAISE EXCEPTION 'Unauthorised role change';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_profile_role ON public.profiles;
CREATE TRIGGER trg_guard_profile_role
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_role_update();

CREATE OR REPLACE FUNCTION public.guard_verification_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.verification_status IS DISTINCT FROM OLD.verification_status THEN
    IF NOT public.is_admin(auth.uid()) THEN
      NEW.verification_status := OLD.verification_status;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_company_verification ON public.companies;
CREATE TRIGGER trg_guard_company_verification
  BEFORE UPDATE ON public.companies
  FOR EACH ROW EXECUTE FUNCTION public.guard_verification_status();

DROP TRIGGER IF EXISTS trg_guard_employer_verification ON public.employer_profiles;
CREATE TRIGGER trg_guard_employer_verification
  BEFORE UPDATE ON public.employer_profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_verification_status();

DROP TRIGGER IF EXISTS trg_guard_partner_verification ON public.partner_profiles;
CREATE TRIGGER trg_guard_partner_verification
  BEFORE UPDATE ON public.partner_profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_verification_status();

-- 1. profiles policies
DROP POLICY IF EXISTS "Users view own profile" ON public.profiles;
CREATE POLICY "Users view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Users update own profile" ON public.profiles;
CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id OR public.is_admin(auth.uid()));

-- 2. user_roles policies (only admins modify roles)
DROP POLICY IF EXISTS "Users view own roles" ON public.user_roles;
CREATE POLICY "Users view own roles" ON public.user_roles
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins manage user_roles" ON public.user_roles;
CREATE POLICY "Admins manage user_roles" ON public.user_roles
  FOR ALL USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

-- 3. candidate_profiles policies
DROP POLICY IF EXISTS "Candidate manages own profile" ON public.candidate_profiles;
CREATE POLICY "Candidate manages own profile" ON public.candidate_profiles
  FOR ALL USING (auth.uid() = user_id OR public.is_admin(auth.uid()))
  WITH CHECK (auth.uid() = user_id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Employers and partners view discoverable candidates" ON public.candidate_profiles;
CREATE POLICY "Employers and partners view discoverable candidates" ON public.candidate_profiles
  FOR SELECT USING (
    profile_visibility IN ('network_anonymized', 'consent_only')
    AND (
      public.has_role(auth.uid(), 'employer'::app_role)
      OR public.has_role(auth.uid(), 'partner'::app_role)
    )
  );

-- 4. companies policies
DROP POLICY IF EXISTS "Public reads verified companies" ON public.companies;
CREATE POLICY "Public reads verified companies" ON public.companies
  FOR SELECT USING (
    verification_status = 'verified'
    OR auth.uid() = owner_user_id
    OR public.is_admin(auth.uid())
  );

DROP POLICY IF EXISTS "Owner inserts company" ON public.companies;
CREATE POLICY "Owner inserts company" ON public.companies
  FOR INSERT WITH CHECK (auth.uid() = owner_user_id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Owner or admin updates company" ON public.companies;
CREATE POLICY "Owner or admin updates company" ON public.companies
  FOR UPDATE USING (auth.uid() = owner_user_id OR public.is_admin(auth.uid()));

-- 5. employer_profiles policies
DROP POLICY IF EXISTS "Employer manages own profile" ON public.employer_profiles;
CREATE POLICY "Employer manages own profile" ON public.employer_profiles
  FOR ALL USING (auth.uid() = user_id OR public.is_admin(auth.uid()))
  WITH CHECK (auth.uid() = user_id OR public.is_admin(auth.uid()));

-- 6. partner_profiles policies
DROP POLICY IF EXISTS "Partner manages own profile" ON public.partner_profiles;
CREATE POLICY "Partner manages own profile" ON public.partner_profiles
  FOR ALL USING (auth.uid() = user_id OR public.is_admin(auth.uid()))
  WITH CHECK (auth.uid() = user_id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins view all partners" ON public.partner_profiles;
CREATE POLICY "Admins view all partners" ON public.partner_profiles
  FOR SELECT USING (public.is_admin(auth.uid()));

-- 7. jobs policies
DROP POLICY IF EXISTS "Public reads open jobs" ON public.jobs;
CREATE POLICY "Public reads open jobs" ON public.jobs
  FOR SELECT USING (
    status = 'open'
    OR auth.uid() = posted_by_user_id
    OR public.is_admin(auth.uid())
  );

DROP POLICY IF EXISTS "Employers and partners create jobs" ON public.jobs;
CREATE POLICY "Employers and partners create jobs" ON public.jobs
  FOR INSERT WITH CHECK (
    auth.uid() = posted_by_user_id
    AND (
      public.has_role(auth.uid(), 'employer'::app_role)
      OR public.has_role(auth.uid(), 'partner'::app_role)
      OR public.is_admin(auth.uid())
    )
  );

DROP POLICY IF EXISTS "Job owner or admin updates jobs" ON public.jobs;
CREATE POLICY "Job owner or admin updates jobs" ON public.jobs
  FOR UPDATE USING (
    auth.uid() = posted_by_user_id OR public.is_admin(auth.uid())
  );

DROP POLICY IF EXISTS "Job owner or admin deletes jobs" ON public.jobs;
CREATE POLICY "Job owner or admin deletes jobs" ON public.jobs
  FOR DELETE USING (
    auth.uid() = posted_by_user_id OR public.is_admin(auth.uid())
  );

-- 8. applications policies
DROP POLICY IF EXISTS "Candidate manages own applications" ON public.applications;
CREATE POLICY "Candidate manages own applications" ON public.applications
  FOR ALL USING (auth.uid() = candidate_user_id)
  WITH CHECK (auth.uid() = candidate_user_id);

DROP POLICY IF EXISTS "Job owner reads and updates applications" ON public.applications;
CREATE POLICY "Job owner reads and updates applications" ON public.applications
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.jobs j
      WHERE j.id = applications.job_id AND j.posted_by_user_id = auth.uid()
    )
    OR public.is_admin(auth.uid())
  );

DROP POLICY IF EXISTS "Job owner updates application status" ON public.applications;
CREATE POLICY "Job owner updates application status" ON public.applications
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.jobs j
      WHERE j.id = applications.job_id AND j.posted_by_user_id = auth.uid()
    )
    OR public.is_admin(auth.uid())
  );

-- Saved jobs
DROP POLICY IF EXISTS "Candidate manages own saved jobs" ON public.saved_jobs;
CREATE POLICY "Candidate manages own saved jobs" ON public.saved_jobs
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 9, 10, 11. work_experience, candidate_skills, industry_expertise
DROP POLICY IF EXISTS "Candidate manages own work experience" ON public.work_experience;
CREATE POLICY "Candidate manages own work experience" ON public.work_experience
  FOR ALL USING (auth.uid() = candidate_user_id OR public.is_admin(auth.uid()))
  WITH CHECK (auth.uid() = candidate_user_id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Recruiters read discoverable candidate work experience" ON public.work_experience;
CREATE POLICY "Recruiters read discoverable candidate work experience" ON public.work_experience
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.candidate_profiles cp
      WHERE cp.user_id = work_experience.candidate_user_id
        AND cp.profile_visibility IN ('network_anonymized', 'consent_only')
    )
    AND (
      public.has_role(auth.uid(), 'employer'::app_role)
      OR public.has_role(auth.uid(), 'partner'::app_role)
    )
  );

DROP POLICY IF EXISTS "Candidate manages own skills" ON public.candidate_skills;
CREATE POLICY "Candidate manages own skills" ON public.candidate_skills
  FOR ALL USING (auth.uid() = candidate_user_id OR public.is_admin(auth.uid()))
  WITH CHECK (auth.uid() = candidate_user_id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Recruiters read discoverable skills" ON public.candidate_skills;
CREATE POLICY "Recruiters read discoverable skills" ON public.candidate_skills
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.candidate_profiles cp
      WHERE cp.user_id = candidate_skills.candidate_user_id
        AND cp.profile_visibility IN ('network_anonymized', 'consent_only')
    )
    AND (
      public.has_role(auth.uid(), 'employer'::app_role)
      OR public.has_role(auth.uid(), 'partner'::app_role)
    )
  );

DROP POLICY IF EXISTS "Candidate manages own industry expertise" ON public.industry_expertise;
CREATE POLICY "Candidate manages own industry expertise" ON public.industry_expertise
  FOR ALL USING (auth.uid() = candidate_user_id OR public.is_admin(auth.uid()))
  WITH CHECK (auth.uid() = candidate_user_id OR public.is_admin(auth.uid()));

-- 12. resume_files
DROP POLICY IF EXISTS "Candidate manages own resume files" ON public.resume_files;
CREATE POLICY "Candidate manages own resume files" ON public.resume_files
  FOR ALL USING (auth.uid() = user_id OR public.is_admin(auth.uid()))
  WITH CHECK (auth.uid() = user_id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Approved contact or job applicant resume access" ON public.resume_files;
CREATE POLICY "Approved contact or job applicant resume access" ON public.resume_files
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.contact_requests cr
      WHERE cr.candidate_user_id = resume_files.user_id
        AND cr.requester_user_id = auth.uid()
        AND cr.status = 'approved'
    )
    OR EXISTS (
      SELECT 1 FROM public.applications a
      JOIN public.jobs j ON j.id = a.job_id
      WHERE a.candidate_user_id = resume_files.user_id
        AND j.posted_by_user_id = auth.uid()
    )
  );

-- 13. hiring_mandates
DROP POLICY IF EXISTS "Partner manages own hiring mandates" ON public.hiring_mandates;
CREATE POLICY "Partner manages own hiring mandates" ON public.hiring_mandates
  FOR ALL USING (auth.uid() = partner_user_id OR public.is_admin(auth.uid()))
  WITH CHECK (auth.uid() = partner_user_id OR public.is_admin(auth.uid()));

-- 14. shortlists
DROP POLICY IF EXISTS "Owner manages own shortlists" ON public.shortlists;
CREATE POLICY "Owner manages own shortlists" ON public.shortlists
  FOR ALL USING (auth.uid() = owner_user_id OR public.is_admin(auth.uid()))
  WITH CHECK (auth.uid() = owner_user_id OR public.is_admin(auth.uid()));

-- 15. contact_requests
DROP POLICY IF EXISTS "Requester creates and reads contact requests" ON public.contact_requests;
CREATE POLICY "Requester creates and reads contact requests" ON public.contact_requests
  FOR INSERT WITH CHECK (
    auth.uid() = requester_user_id
    AND (
      public.has_role(auth.uid(), 'employer'::app_role)
      OR public.has_role(auth.uid(), 'partner'::app_role)
      OR public.is_admin(auth.uid())
    )
  );

DROP POLICY IF EXISTS "Parties view relevant contact requests" ON public.contact_requests;
CREATE POLICY "Parties view relevant contact requests" ON public.contact_requests
  FOR SELECT USING (
    auth.uid() = requester_user_id
    OR auth.uid() = candidate_user_id
    OR public.is_admin(auth.uid())
  );

DROP POLICY IF EXISTS "Candidate responds to contact request" ON public.contact_requests;
CREATE POLICY "Candidate responds to contact request" ON public.contact_requests
  FOR UPDATE USING (
    auth.uid() = candidate_user_id OR public.is_admin(auth.uid())
  );

-- 16. candidate_consents
DROP POLICY IF EXISTS "Candidate manages own consents" ON public.candidate_consents;
CREATE POLICY "Candidate manages own consents" ON public.candidate_consents
  FOR ALL USING (auth.uid() = candidate_user_id OR public.is_admin(auth.uid()))
  WITH CHECK (auth.uid() = candidate_user_id OR public.is_admin(auth.uid()));

-- 17. notifications
DROP POLICY IF EXISTS "Users manage own notifications" ON public.notifications;
CREATE POLICY "Users manage own notifications" ON public.notifications
  FOR ALL USING (auth.uid() = user_id OR public.is_admin(auth.uid()))
  WITH CHECK (auth.uid() = user_id OR public.is_admin(auth.uid()));

-- 18. audit_logs
DROP POLICY IF EXISTS "Authenticated users append own audit logs" ON public.audit_logs;
CREATE POLICY "Authenticated users append own audit logs" ON public.audit_logs
  FOR INSERT WITH CHECK (auth.uid() = actor_user_id);

DROP POLICY IF EXISTS "Only admins read audit logs" ON public.audit_logs;
CREATE POLICY "Only admins read audit logs" ON public.audit_logs
  FOR SELECT USING (public.is_admin(auth.uid()));

-- Private Storage Buckets
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('candidate-resumes', 'candidate-resumes', FALSE),
  ('company-documents', 'company-documents', FALSE),
  ('profile-assets', 'profile-assets', FALSE)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS for candidate-resumes
DROP POLICY IF EXISTS "Candidate uploads own resumes" ON storage.objects;
CREATE POLICY "Candidate uploads own resumes" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'candidate-resumes'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

DROP POLICY IF EXISTS "Candidate updates or deletes own resumes" ON storage.objects;
CREATE POLICY "Candidate updates or deletes own resumes" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'candidate-resumes'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

DROP POLICY IF EXISTS "Authorised users read candidate resumes" ON storage.objects;
CREATE POLICY "Authorised users read candidate resumes" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'candidate-resumes'
    AND (
      (storage.foldername(name))[1] = auth.uid()::TEXT
      OR public.is_admin(auth.uid())
      OR EXISTS (
        SELECT 1 FROM public.contact_requests cr
        WHERE cr.candidate_user_id::TEXT = (storage.foldername(name))[1]
          AND cr.requester_user_id = auth.uid()
          AND cr.status = 'approved'
      )
      OR EXISTS (
        SELECT 1 FROM public.applications a
        JOIN public.jobs j ON j.id = a.job_id
        WHERE a.candidate_user_id::TEXT = (storage.foldername(name))[1]
          AND j.posted_by_user_id = auth.uid()
      )
    )
  );

-- Storage RLS for company-documents and profile-assets
DROP POLICY IF EXISTS "Users manage own company documents" ON storage.objects;
CREATE POLICY "Users manage own company documents" ON storage.objects
  FOR ALL TO authenticated
  USING (
    bucket_id = 'company-documents'
    AND ((storage.foldername(name))[1] = auth.uid()::TEXT OR public.is_admin(auth.uid()))
  )
  WITH CHECK (
    bucket_id = 'company-documents'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

DROP POLICY IF EXISTS "Users manage own profile assets" ON storage.objects;
CREATE POLICY "Users manage own profile assets" ON storage.objects
  FOR ALL TO authenticated
  USING (
    bucket_id = 'profile-assets'
    AND ((storage.foldername(name))[1] = auth.uid()::TEXT OR public.is_admin(auth.uid()))
  )
  WITH CHECK (
    bucket_id = 'profile-assets'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

-- Refresh PostgREST schema cache
NOTIFY pgrst, 'reload schema';
