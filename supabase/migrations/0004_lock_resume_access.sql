alter policy "Authorised users read candidate resumes" on storage.objects using (
  bucket_id = 'candidate-resumes' and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_admin(auth.uid())
    or (public.is_verified_recruiter() and (
      exists (select 1 from public.contact_requests cr
        where cr.candidate_user_id::text = (storage.foldername(objects.name))[1]
        and cr.requester_user_id = auth.uid() and cr.status = 'approved')
      or exists (select 1 from public.applications a join public.jobs j on j.id = a.job_id
        where a.candidate_user_id::text = (storage.foldername(objects.name))[1]
        and j.posted_by_user_id = auth.uid() and a.status <> 'withdrawn')))));
