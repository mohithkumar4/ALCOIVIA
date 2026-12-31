"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, AlertCircle, ArrowRight } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo");
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError(null);
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      });

      if (error || !data.user) {
        setAuthError(error?.message || "Invalid email or password.");
        return;
      }

      const isSafeRedirect = Boolean(
        redirectTo &&
          redirectTo.startsWith("/") &&
          !redirectTo.startsWith("//") &&
          !redirectTo.startsWith("/\\")
      );

      if (isSafeRedirect && redirectTo) {
        router.push(redirectTo);
        router.refresh();
        return;
      }

      // Resolve authoritative role from database
      const [{ data: roleRows }, { data: profile }] = await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", data.user.id),
        supabase
          .from("profiles")
          .select("active_role")
          .eq("id", data.user.id)
          .maybeSingle(),
      ]);

      const roles = (roleRows ?? []).map((r) => r.role as string);
      const effectiveRole =
        roles.includes("admin") && profile?.active_role === "admin"
          ? "admin"
          : profile?.active_role || roles[0] || "candidate";

      const routeMap: Record<string, string> = {
        candidate: "/candidate/dashboard",
        employer: "/employer/dashboard",
        partner: "/partner/dashboard",
        admin: "/admin/dashboard",
      };

      router.push(routeMap[effectiveRole] ?? "/candidate/dashboard");
      router.refresh();
    } catch {
      setAuthError("Unable to reach authentication service. Try again.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5 rounded-3xl border border-[#E5E8E7] bg-white p-7 shadow-sm"
    >
      <div className="space-y-2">
        <Label htmlFor="email">Email Address</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@domain.com"
          {...register("email")}
        />
        {errors.email && (
          <p className="text-xs text-red-600">{errors.email.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          <Link
            href="/forgot-password"
            className="text-xs font-medium text-[#397B86] hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          {...register("password")}
        />
        {errors.password && (
          <p className="text-xs text-red-600">{errors.password.message}</p>
        )}
      </div>

      {authError && (
        <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{authError}</span>
        </div>
      )}

      <Button type="submit" disabled={isSubmitting} className="w-full" size="lg">
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Signing in...
          </>
        ) : (
          <>
            Sign In
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </Button>

      <p className="pt-2 text-center text-xs text-[#526062]">
        New to ALCOIVIA?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#245B66] hover:underline"
        >
          Join the Network
        </Link>
      </p>
    </form>
  );
}

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to access your ALCOIVIA workspace."
    >
      <Suspense fallback={<div className="h-64 rounded-3xl bg-white p-7" />}>
        <LoginFormContent />
      </Suspense>
    </AuthShell>
  );
}
