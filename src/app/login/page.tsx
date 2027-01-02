"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Loader2,
  AlertCircle,
  ArrowRight,
  Building2,
  Briefcase,
} from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

type LoginFormValues = z.infer<typeof loginSchema>;
type LoginPortal = "employer" | "partner";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo");
  const initialPortal: LoginPortal =
    searchParams.get("portal") === "partner" ||
    redirectTo?.startsWith("/partner")
      ? "partner"
      : "employer";

  const [loginPortal, setLoginPortal] = useState<LoginPortal>(initialPortal);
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

      // Resolve authoritative role from database — never grant a role client-side
      const { data: roleRows } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id);

      const roles = (roleRows ?? []).map((r) => r.role as string);

      const isSafeRedirect = Boolean(
        redirectTo &&
          redirectTo.startsWith("/") &&
          !redirectTo.startsWith("//") &&
          !redirectTo.startsWith("/\\")
      );

      // Existing admins can always sign in
      if (roles.includes("admin")) {
        router.push(
          isSafeRedirect && redirectTo ? redirectTo : "/admin/dashboard"
        );
        router.refresh();
        return;
      }

      if (loginPortal === "employer") {
        if (!roles.includes("employer")) {
          await supabase.auth.signOut();
          setAuthError(
            "This account does not have Employer access. Please choose Partner Login or sign in with an Employer account."
          );
          return;
        }
        router.push(
          isSafeRedirect && redirectTo ? redirectTo : "/employer/dashboard"
        );
        router.refresh();
        return;
      }

      if (!roles.includes("partner")) {
        await supabase.auth.signOut();
        setAuthError(
          "This account does not have Recruitment Partner access. Please choose Employer Login or sign in with a Partner account."
        );
        return;
      }

      router.push(
        isSafeRedirect && redirectTo ? redirectTo : "/partner/dashboard"
      );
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
        <Label>Select Login Portal</Label>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              setLoginPortal("employer");
              setAuthError(null);
            }}
            className={cn(
              "flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-xs font-semibold transition-all cursor-pointer",
              loginPortal === "employer"
                ? "border-[#245B66] bg-[#F0EFF8] text-[#245B66] shadow-xs"
                : "border-[#E5E8E7] bg-white text-[#526062] hover:border-[#397B86]/40"
            )}
          >
            <Building2 className="h-4 w-4" />
            Employer Login
          </button>

          <button
            type="button"
            onClick={() => {
              setLoginPortal("partner");
              setAuthError(null);
            }}
            className={cn(
              "flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-xs font-semibold transition-all cursor-pointer",
              loginPortal === "partner"
                ? "border-[#245B66] bg-[#F0EFF8] text-[#245B66] shadow-xs"
                : "border-[#E5E8E7] bg-white text-[#526062] hover:border-[#397B86]/40"
            )}
          >
            <Briefcase className="h-4 w-4" />
            Partner Login
          </button>
        </div>
      </div>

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
            {loginPortal === "employer" ? "Sign In as Employer" : "Sign In as Partner"}
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </Button>

      <p className="pt-2 text-center text-xs text-[#526062]">
        New to Allchovine?{" "}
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
      subtitle="Sign in to access your Allchovine workspace."
    >
      <Suspense fallback={<div className="h-64 rounded-3xl bg-white p-7" />}>
        <LoginFormContent />
      </Suspense>
    </AuthShell>
  );
}
