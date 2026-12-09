import { createClient } from "@/lib/supabase/server";
import type { AppRole, Profile } from "@/types/database";

export interface CurrentSessionUser {
  id: string;
  email: string;
  profile: Profile | null;
  roles: AppRole[];
  dashboardHref: string;
}

export const ROLE_DASHBOARD_MAP: Record<AppRole, string> = {
  candidate: "/candidate/dashboard",
  employer: "/employer/dashboard",
  partner: "/partner/dashboard",
  admin: "/admin/dashboard",
};

export async function getCurrentUserContext(): Promise<CurrentSessionUser | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return null;
    }

    const [{ data: profile }, { data: roleRows }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
      supabase.from("user_roles").select("role").eq("user_id", user.id),
    ]);

    const roles = (roleRows ?? []).map((row) => row.role as AppRole);
    const activeRole: AppRole =
      (profile?.active_role as AppRole) || roles[0] || "candidate";

    return {
      id: user.id,
      email: user.email ?? "",
      profile: (profile as Profile | null) ?? null,
      roles,
      dashboardHref: ROLE_DASHBOARD_MAP[activeRole] ?? "/candidate/dashboard",
    };
  } catch {
    return null;
  }
}
