import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const { bucket, path } = (await request.json()) as {
      bucket?: string;
      path?: string;
    };

    if (
      !bucket ||
      !path ||
      !["candidate-resumes", "company-documents", "profile-assets"].includes(
        bucket
      )
    ) {
      return NextResponse.json(
        { error: "Invalid bucket or file path." },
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

    // Generate short-lived (60s) signed URL; Supabase Storage RLS enforces permissions
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(path, 60);

    if (error || !data?.signedUrl) {
      return NextResponse.json(
        { error: "Access denied or document not found." },
        { status: 403 }
      );
    }

    await supabase.from("audit_logs").insert({
      actor_user_id: user.id,
      action: "signed_document_access",
      entity_type: bucket,
      entity_id: path,
    });

    return NextResponse.json({ signedUrl: data.signedUrl });
  } catch {
    return NextResponse.json(
      { error: "Unable to issue signed URL." },
      { status: 500 }
    );
  }
}
