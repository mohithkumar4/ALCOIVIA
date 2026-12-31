import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { AppRole } from "@/types/database";

const ROLE_DASHBOARDS: Record<AppRole, string> = {
  candidate: "/candidate/dashboard",
  employer: "/employer/dashboard",
  partner: "/partner/dashboard",
  admin: "/admin/dashboard",
};

const PROTECTED_PREFIXES = [
  { prefix: "/candidate", requiredRole: "candidate" as AppRole },
  { prefix: "/employer", requiredRole: "employer" as AppRole },
  { prefix: "/partner", requiredRole: "partner" as AppRole },
  { prefix: "/admin", requiredRole: "admin" as AppRole },
];

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return supabaseResponse;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const matchedProtected = PROTECTED_PREFIXES.find(
    (item) =>
      pathname === item.prefix || pathname.startsWith(`${item.prefix}/`)
  );

  if (matchedProtected && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (
    user &&
    (matchedProtected ||
      pathname === "/" ||
      pathname === "/login" ||
      pathname === "/register")
  ) {
    // Verify role from authoritative database user_roles / profiles table
    const { data: roleRows } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id);

    const assignedRoles = (roleRows ?? []).map((r) => r.role as AppRole);

    const { data: profile } = await supabase
      .from("profiles")
      .select("active_role")
      .eq("id", user.id)
      .maybeSingle();

    const effectiveRole: AppRole =
      assignedRoles.includes("admin") && pathname.startsWith("/admin")
        ? "admin"
        : (profile?.active_role as AppRole) || assignedRoles[0] || "candidate";

    if (matchedProtected) {
      const hasRequiredRole =
        assignedRoles.includes(matchedProtected.requiredRole) ||
        (matchedProtected.requiredRole !== "admin" &&
          effectiveRole === matchedProtected.requiredRole);

      if (!hasRequiredRole) {
        const redirectUrl = request.nextUrl.clone();
        redirectUrl.pathname = ROLE_DASHBOARDS[effectiveRole] ?? "/";
        return NextResponse.redirect(redirectUrl);
      }
    }

    if (
      pathname === "/login" ||
      pathname === "/register" ||
      (pathname === "/" && effectiveRole === "candidate")
    ) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = ROLE_DASHBOARDS[effectiveRole] ?? "/";
      return NextResponse.redirect(redirectUrl);
    }
  }

  return supabaseResponse;
}
