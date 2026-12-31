import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

const ALLOWED_OTP_TYPES = new Set<EmailOtpType>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]);

function isSafeRelativePath(path: string | null): path is string {
  return Boolean(
    path &&
      path.startsWith("/") &&
      !path.startsWith("//") &&
      !path.startsWith("/\\")
  );
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const typeParam = searchParams.get("type");
  const next = searchParams.get("next");

  const supabase = await createClient();
  let authenticatedUserId: string | null = null;

  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      authenticatedUserId = data.user.id;
    }
  } else if (
    tokenHash &&
    typeParam &&
    ALLOWED_OTP_TYPES.has(typeParam as EmailOtpType)
  ) {
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: typeParam as EmailOtpType,
    });
    if (!error && data.user) {
      authenticatedUserId = data.user.id;
    }
  }

  if (authenticatedUserId) {
    if (isSafeRelativePath(next)) {
      return NextResponse.redirect(`${origin}${next}`);
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("active_role")
      .eq("id", authenticatedUserId)
      .maybeSingle();

    const roleRouteMap: Record<string, string> = {
      candidate: "/candidate/dashboard",
      employer: "/employer/dashboard",
      partner: "/partner/dashboard",
      admin: "/admin/dashboard",
    };

    const target =
      roleRouteMap[profile?.active_role ?? "candidate"] ??
      "/candidate/dashboard";
    return NextResponse.redirect(`${origin}${target}`);
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
