-- ALCOIVIA: Guest (no-login) job applications & private resume storage
-- Does not modify 0001-0004 or delete any existing tables/data.

CREATE TABLE IF NOT EXISTS public.guest_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  mobile_number TEXT NOT NULL,
  resume_storage_path TEXT NOT NULL,
  resume_file_name TEXT NOT NULL,
  resume_mime_type TEXT,
  resume_size_bytes BIGINT,
  consent_given BOOLEAN NOT NULL DEFAULT TRUE CHECK (consent_given = TRUE),
  status public.application_status NOT NULL DEFAULT 'submitted',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_guest_applications_job ON public.guest_applications(job_id);
CREATE INDEX IF NOT EXISTS idx_guest_applications_created ON public.guest_applications(created_at DESC);

DROP TRIGGER IF EXISTS trg_guest_applications_updated_at ON public.guest_applications;
CREATE TRIGGER trg_guest_applications_updated_at
  BEFORE UPDATE ON public.guest_applications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.guest_applications ENABLE ROW LEVEL SECURITY;

-- No public/anon policies: guest submissions go exclusively through the server API route.
-- Verified job owners and admins can view and update guest applications for their own jobs.
DROP POLICY IF EXISTS "Job owners and admins read guest applications" ON public.guest_applications;
CREATE POLICY "Job owners and admins read guest applications" ON public.guest_applications
  FOR SELECT TO authenticated
  USING (
    public.is_admin(auth.uid())
    OR (
      public.is_verified_recruiter()
      AND EXISTS (
        SELECT 1 FROM public.jobs j
        WHERE j.id = guest_applications.job_id
          AND j.posted_by_user_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "Job owners and admins update guest applications" ON public.guest_applications;
CREATE POLICY "Job owners and admins update guest applications" ON public.guest_applications
  FOR UPDATE TO authenticated
  USING (
    public.is_admin(auth.uid())
    OR (
      public.is_verified_recruiter()
      AND EXISTS (
        SELECT 1 FROM public.jobs j
        WHERE j.id = guest_applications.job_id
          AND j.posted_by_user_id = auth.uid()
      )
    )
  )
  WITH CHECK (
    public.is_admin(auth.uid())
    OR (
      public.is_verified_recruiter()
      AND EXISTS (
        SELECT 1 FROM public.jobs j
        WHERE j.id = guest_applications.job_id
          AND j.posted_by_user_id = auth.uid()
      )
    )
  );

NOTIFY pgrst, 'reload schema';

create or replace function public.guard_guest_application()
returns trigger language plpgsql set search_path = '' as $$
begin
  if (to_jsonb(new) - 'status' - 'updated_at')
     is distinct from (to_jsonb(old) - 'status' - 'updated_at') then
    raise exception 'Only the application status can be changed';
  end if;
  return new;
end $$;

drop trigger if exists trg_guard_guest_application on public.guest_applications;
create trigger trg_guard_guest_application before update on public.guest_applications
  for each row execute function public.guard_guest_application();
