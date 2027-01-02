import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { applicationId?: string };
    const applicationId = body.applicationId;

    if (!applicationId) {
      return NextResponse.json(
        { error: "Application ID is required." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorised." }, { status: 401 });
    }

    const [{ data: adminRole }, { data: isVerifiedRecruiter }] =
      await Promise.all([
        supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", user.id)
          .eq("role", "admin")
          .maybeSingle(),
        supabase.rpc("is_verified_recruiter"),
      ]);

    const isAdmin = Boolean(adminRole);
    const isVerified = Boolean(isVerifiedRecruiter);

    if (!isAdmin && !isVerified) {
      return NextResponse.json(
        { error: "Account verification required to access applicant resumes." },
        { status: 403 }
      );
    }

    const adminClient = createAdminClient();
    if (!adminClient) {
      return NextResponse.json(
        { error: "Server configuration missing for resume signing." },
        { status: 503 }
      );
    }

    const { data: appRow, error: appErr } = await adminClient
      .from("guest_applications")
      .select("id, job_id, resume_storage_path, jobs(posted_by_user_id)")
      .eq("id", applicationId)
      .maybeSingle();

    if (appErr || !appRow) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }

    const joinedJob = Array.isArray(appRow.jobs)
      ? appRow.jobs[0]
      : appRow.jobs;

    if (!isAdmin && joinedJob?.posted_by_user_id !== user.id) {
      return NextResponse.json(
        { error: "You do not own the job for this application." },
        { status: 403 }
      );
    }

    const { data: signed, error: signErr } = await adminClient.storage
      .from("candidate-resumes")
      .createSignedUrl(appRow.resume_storage_path, 60);

    if (signErr || !signed?.signedUrl) {
      return NextResponse.json(
        { error: "Unable to generate signed resume URL." },
        { status: 500 }
      );
    }

    await supabase.from("audit_logs").insert({
      actor_user_id: user.id,
      action: "guest_resume_signed_access",
      entity_type: "guest_applications",
      entity_id: appRow.id,
    });

    return NextResponse.json({ signedUrl: signed.signedUrl });
  } catch {
    return NextResponse.json(
      { error: "Unable to process resume access request." },
      { status: 500 }
    );
  }
}
