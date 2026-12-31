-- ALCOIVIA: candidate privacy fix. Changes rules only; deletes no tables or data.
begin;

-- 1. Is the caller a verified employer or partner?
create or replace function public.is_verified_recruiter()
returns boolean language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and (
    (public.has_role(auth.uid(), 'employer'::public.app_role) and (
       exists (select 1 from public.companies c where c.owner_user_id = auth.uid()
               and c.verification_status = 'verified'::public.verification_status)
       or exists (select 1 from public.employer_profiles e where e.user_id = auth.uid()
               and e.verification_status = 'verified'::public.verification_status)))
    or (public.has_role(auth.uid(), 'partner'::public.app_role)
       and exists (select 1 from public.partner_profiles p where p.user_id = auth.uid()
               and p.verification_status = 'verified'::public.verification_status)));
$$;

-- 2. May the caller see this candidate's skills and work history?
create or replace function public.can_view_candidate_history(target uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.is_verified_recruiter() and (
    exists (select 1 from public.candidate_profiles cp where cp.user_id = target
            and cp.profile_visibility = 'network_anonymized')
    or exists (select 1 from public.contact_requests cr where cr.candidate_user_id = target
            and cr.requester_user_id = auth.uid()
            and cr.status = 'approved'::public.consent_request_status)
    or exists (select 1 from public.applications a join public.jobs j on j.id = a.job_id
            where a.candidate_user_id = target and j.posted_by_user_id = auth.uid()
            and a.status <> 'withdrawn'::public.application_status));
$$;

-- 3. Full profile rows: only after consent or a real application
drop policy if exists "Employers and partners view discoverable candidates" on public.candidate_profiles;
drop policy if exists "Verified recruiters view consented or applicant candidates" on public.candidate_profiles;
create policy "Verified recruiters view consented or applicant candidates" on public.candidate_profiles
  for select to authenticated using (
    public.is_verified_recruiter() and (
      exists (select 1 from public.contact_requests cr
              where cr.candidate_user_id = candidate_profiles.user_id
              and cr.requester_user_id = auth.uid()
              and cr.status = 'approved'::public.consent_request_status)
      or exists (select 1 from public.applications a join public.jobs j on j.id = a.job_id
              where a.candidate_user_id = candidate_profiles.user_id
              and j.posted_by_user_id = auth.uid()
              and a.status <> 'withdrawn'::public.application_status)));

drop policy if exists "Recruiters read discoverable candidate work experience" on public.work_experience;
create policy "Recruiters read discoverable candidate work experience" on public.work_experience
  for select to authenticated using (public.can_view_candidate_history(candidate_user_id));

drop policy if exists "Recruiters read discoverable skills" on public.candidate_skills;
create policy "Recruiters read discoverable skills" on public.candidate_skills
  for select to authenticated using (public.can_view_candidate_history(candidate_user_id));

-- 4. HOLE: a recruiter could create a request that was already "approved"
drop policy if exists "Requester creates and reads contact requests" on public.contact_requests;
create policy "Requester creates and reads contact requests" on public.contact_requests
  for insert to authenticated with check (
    public.is_admin(auth.uid()) or (
      auth.uid() = requester_user_id
      and status <> 'approved'::public.consent_request_status
      and (public.has_role(auth.uid(), 'employer'::public.app_role)
           or public.has_role(auth.uid(), 'partner'::public.app_role))));

-- 5. HOLE: a job owner could move an application onto a different candidate
create or replace function public.guard_application_owner()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.candidate_user_id is distinct from old.candidate_user_id
     or new.job_id is distinct from old.job_id then
    raise exception 'The candidate and job of an application cannot be changed';
  end if;
  return new;
end $$;
drop trigger if exists trg_guard_application_owner on public.applications;
create trigger trg_guard_application_owner before update on public.applications
  for each row execute function public.guard_application_owner();

-- 6. HOLE: the verification guard ran on UPDATE only, not on INSERT
create or replace function public.guard_verification_insert()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.verification_status = 'verified'::public.verification_status
     and auth.uid() is not null
     and not coalesce(public.is_admin(auth.uid()), false) then
    raise exception 'Only an admin can create a verified record';
  end if;
  return new;
end $$;
drop trigger if exists trg_guard_company_insert on public.companies;
create trigger trg_guard_company_insert before insert on public.companies
  for each row execute function public.guard_verification_insert();
drop trigger if exists trg_guard_employer_insert on public.employer_profiles;
create trigger trg_guard_employer_insert before insert on public.employer_profiles
  for each row execute function public.guard_verification_insert();
drop trigger if exists trg_guard_partner_insert on public.partner_profiles;
create trigger trg_guard_partner_insert before insert on public.partner_profiles
  for each row execute function public.guard_verification_insert();

-- 7. Withdrawn applications no longer open the resume
alter policy "Authorised users read candidate resumes" on storage.objects using (
  bucket_id = 'candidate-resumes' and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_admin(auth.uid())
    or exists (select 1 from public.contact_requests cr
         where cr.candidate_user_id::text = (storage.foldername(objects.name))[1]
         and cr.requester_user_id = auth.uid()
         and cr.status = 'approved'::public.consent_request_status)
    or exists (select 1 from public.applications a join public.jobs j on j.id = a.job_id
         where a.candidate_user_id::text = (storage.foldername(objects.name))[1]
         and j.posted_by_user_id = auth.uid()
         and a.status <> 'withdrawn'::public.application_status)));

-- 8. Search list with personal details hidden
create or replace function public.get_discoverable_candidates()
returns table (
  id uuid, user_id uuid, full_name text, email text, mobile_number text, city text, state text,
  current_designation text, total_experience_years numeric, functional_role text,
  industry_segment text, product_expertise text, sales_channel_expertise text[], education text,
  notice_period text, employment_status text, preferred_locations text[],
  relocation_preference text, profile_visibility text, created_at timestamptz, updated_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select cp.id, cp.user_id,
    case when c.ok then cp.full_name end, case when c.ok then cp.email end,
    case when c.ok then cp.mobile_number end,
    cp.city, cp.state, cp.current_designation, cp.total_experience_years::numeric, cp.functional_role,
    cp.industry_segment, cp.product_expertise, cp.sales_channel_expertise, cp.education,
    cp.notice_period, cp.employment_status, cp.preferred_locations, cp.relocation_preference,
    cp.profile_visibility, cp.created_at, cp.updated_at
  from public.candidate_profiles cp
  cross join lateral (select exists (select 1 from public.contact_requests cr
      where cr.candidate_user_id = cp.user_id and cr.requester_user_id = auth.uid()
      and cr.status = 'approved'::public.consent_request_status) as ok) c
  where public.is_verified_recruiter()
    and (cp.profile_visibility = 'network_anonymized'
         or (cp.profile_visibility = 'consent_only' and c.ok));
$$;

revoke all on function public.is_verified_recruiter() from public, anon;
revoke all on function public.can_view_candidate_history(uuid) from public, anon;
revoke all on function public.get_discoverable_candidates() from public, anon;
grant execute on function public.is_verified_recruiter() to authenticated;
grant execute on function public.can_view_candidate_history(uuid) to authenticated;
grant execute on function public.get_discoverable_candidates() to authenticated;

notify pgrst, 'reload schema';
commit;
