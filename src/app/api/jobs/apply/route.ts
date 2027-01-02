import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";

const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 5;

// Best-effort per-instance sliding-window rate limiter
const rateLimitStore = new Map<string, number[]>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const timestamps = (rateLimitStore.get(key) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitStore.set(key, timestamps);
    return true;
  }
  timestamps.push(now);
  rateLimitStore.set(key, timestamps);
  return false;
}

const applyFieldsSchema = z.object({
  jobId: z.string().uuid("Invalid opportunity identifier."),
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(120, "Full name is too long."),
  email: z.string().trim().email("Please enter a valid email address.").max(180),
  mobile: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{6,19}$/, "Please enter a valid mobile number."),
  consent: z.literal("true", {
    message: "You must accept the consent statement to apply.",
  }),
});

interface DetectedResumeType {
  ext: "pdf" | "doc" | "docx";
  mimeType: string;
}

function detectResumeByMagicBytes(bytes: Uint8Array): DetectedResumeType | null {
  if (bytes.length < 8) return null;

  // PDF: %PDF-
  if (
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return { ext: "pdf", mimeType: "application/pdf" };
  }

  // Legacy DOC (OLE2 Compound Document): D0 CF 11 E0 A1 B1 1A E1
  if (
    bytes[0] === 0xd0 &&
    bytes[1] === 0xcf &&
    bytes[2] === 0x11 &&
    bytes[3] === 0xe0 &&
    bytes[4] === 0xa1 &&
    bytes[5] === 0xb1 &&
    bytes[6] === 0x1a &&
    bytes[7] === 0xe1
  ) {
    return { ext: "doc", mimeType: "application/msword" };
  }

  // DOCX (ZIP PK\x03\x04 containing OOXML markers)
  if (
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    bytes[2] === 0x03 &&
    bytes[3] === 0x04
  ) {
    const ascii = Buffer.from(bytes).toString("latin1");
    if (ascii.includes("[Content_Types].xml") || ascii.includes("word/")) {
      return {
        ext: "docx",
        mimeType:
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      };
    }
  }

  return null;
}

export async function POST(request: Request) {
  try {
    const forwardedFor = request.headers.get("x-forwarded-for") || "";
    const clientIp = forwardedFor.split(",")[0]?.trim() || "unknown";

    if (isRateLimited(`ip:${clientIp}`)) {
      return NextResponse.json(
        { error: "Too many application attempts. Please wait a few minutes." },
        { status: 429 }
      );
    }

    const formData = await request.formData();

    // Honeypot anti-spam trap: bots fill hidden fields
    const honeypot = formData.get("website_url");
    if (typeof honeypot === "string" && honeypot.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    const parsed = applyFieldsSchema.safeParse({
      jobId: formData.get("jobId"),
      fullName: formData.get("fullName"),
      email: formData.get("email"),
      mobile: formData.get("mobile"),
      consent: formData.get("consent"),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid form inputs." },
        { status: 400 }
      );
    }

    const { jobId, fullName, email, mobile } = parsed.data;

    if (isRateLimited(`email:${email.toLowerCase()}:${jobId}`)) {
      return NextResponse.json(
        { error: "You have recently submitted an application for this role." },
        { status: 429 }
      );
    }

    const resumeEntry = formData.get("resume");
    if (!(resumeEntry instanceof File) || resumeEntry.size === 0) {
      return NextResponse.json(
        { error: "Please attach your resume (PDF, DOC, or DOCX)." },
        { status: 400 }
      );
    }

    if (resumeEntry.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "Resume file must be 4 MB or smaller." },
        { status: 400 }
      );
    }

    const fileBuffer = new Uint8Array(await resumeEntry.arrayBuffer());
    const detected = detectResumeByMagicBytes(fileBuffer);
    if (!detected) {
      return NextResponse.json(
        {
          error:
            "Unsupported file format. Only genuine PDF, DOC, or DOCX resumes are accepted.",
        },
        { status: 400 }
      );
    }

    const adminClient = createAdminClient();
    if (!adminClient) {
      return NextResponse.json(
        {
          error:
            "Application service is temporarily unavailable. Server configuration required.",
        },
        { status: 503 }
      );
    }

    // Verify job exists and is currently open
    const { data: job, error: jobErr } = await adminClient
      .from("jobs")
      .select("id, status")
      .eq("id", jobId)
      .maybeSingle();

    if (jobErr || !job || job.status !== "open") {
      return NextResponse.json(
        { error: "This opportunity is no longer accepting applications." },
        { status: 404 }
      );
    }

    const storagePath = `guest/${jobId}/${crypto.randomUUID()}.${detected.ext}`;

    const { error: uploadErr } = await adminClient.storage
      .from("candidate-resumes")
      .upload(storagePath, fileBuffer, {
        contentType: detected.mimeType,
        upsert: false,
      });

    if (uploadErr) {
      return NextResponse.json(
        { error: "Unable to store your resume securely. Please try again." },
        { status: 500 }
      );
    }

    const safeDisplayName = resumeEntry.name
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(0, 140);

    const { error: insertErr } = await adminClient
      .from("guest_applications")
      .insert({
        job_id: jobId,
        full_name: fullName,
        email,
        mobile_number: mobile,
        resume_storage_path: storagePath,
        resume_file_name: safeDisplayName || `resume.${detected.ext}`,
        resume_mime_type: detected.mimeType,
        resume_size_bytes: resumeEntry.size,
        consent_given: true,
        status: "submitted",
      });

    if (insertErr) {
      // Clean up uploaded resume if DB insert fails
      await adminClient.storage.from("candidate-resumes").remove([storagePath]);
      return NextResponse.json(
        { error: "Unable to record your application. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to process your application right now." },
      { status: 500 }
    );
  }
}
