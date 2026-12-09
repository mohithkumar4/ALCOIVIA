import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next");

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      if (next && next.startsWith("/")) {
        return NextResponse.redirect(`${origin}${next}`);
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("active_role")
        .eq("id", data.user.id)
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
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
