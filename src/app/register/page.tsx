"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  User,
  Building2,
  Briefcase,
} from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const registerSchema = z.object({
  fullName: z.string().min(2, "Please enter your full name.").max(120),
  email: z.string().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72),
  category: z.enum(["candidate", "employer", "partner"]),
});

type RegisterValues = z.infer<typeof registerSchema>;

const CATEGORIES = [
  {
    id: "candidate" as const,
    label: "Candidate",
    hint: "Alcobev Professional",
    icon: User,
  },
  {
    id: "employer" as const,
    label: "Employer",
    hint: "Beverage Company",
    icon: Building2,
  },
  {
    id: "partner" as const,
    label: "Partner",
    hint: "Search Consultancy",
    icon: Briefcase,
  },
];

function RegisterFormContent() {
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role");
  const defaultCategory =
    initialRole === "employer" || initialRole === "partner"
      ? initialRole
      : "candidate";

  const [serverError, setServerError] = useState<string | null>(null);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      category: defaultCategory,
    },
  });

  const selectedCategory = watch("category");

  const onSubmit = async (values: RegisterValues) => {
    setServerError(null);
    try {
      const supabase = createClient();
      const siteUrl = window.location.origin;

      const { data, error } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
        options: {
          emailRedirectTo: `${siteUrl}/auth/callback`,
          data: {
            full_name: values.fullName,
            // Only non-privileged registration categories are accepted; DB trigger enforces this
            registration_category: values.category,
          },
        },
      });

      if (error) {
        setServerError(error.message);
        return;
      }

      // When email confirmation is enabled and an account already exists,
      // Supabase returns a user object with an empty identities array.
      if (
        data.user &&
        Array.isArray(data.user.identities) &&
        data.user.identities.length === 0
      ) {
        setServerError(
          "Unable to register with this email. If you already have an account, please sign in or use Forgot Password."
        );
        return;
      }

      if (data.user && data.session) {
        const routeMap: Record<string, string> = {
          candidate: "/candidate/dashboard",
          employer: "/employer/dashboard",
          partner: "/partner/dashboard",
        };
        window.location.href = routeMap[values.category] ?? "/candidate/dashboard";
        return;
      }

      setRegisteredEmail(values.email);
    } catch {
      setServerError("Unable to create your account right now. Try again.");
    }
  };

  if (registeredEmail) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-white p-8 shadow-sm text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-2xl font-light text-[#222B2D]">
          Verify your email address
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#526062]">
          We sent a verification link to <strong>{registeredEmail}</strong>.
          Confirm your email to activate your ALCOIVIA account and access your
          dashboard.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#245B66] px-6 py-2.5 text-xs font-medium uppercase tracking-wider text-white"
        >
          Proceed to Login
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5 rounded-3xl border border-[#E5E8E7] bg-white p-7 shadow-sm"
    >
      <div className="space-y-2">
        <Label>Account Category</Label>
        <div className="grid grid-cols-3 gap-2.5">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setValue("category", cat.id)}
                className={cn(
                  "flex flex-col items-center rounded-2xl border p-3 text-center transition-all cursor-pointer",
                  active
                    ? "border-[#245B66] bg-[#F0EFF8] text-[#245B66] shadow-xs"
                    : "border-[#E5E8E7] bg-white text-[#526062] hover:border-[#397B86]/40"
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="mt-1.5 text-xs font-semibold">{cat.label}</span>
                <span className="text-[10px] opacity-75">{cat.hint}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="fullName">
          {selectedCategory === "partner"
            ? "Your Name / Lead Consultant"
            : "Full Name"}
        </Label>
        <Input
          id="fullName"
          placeholder="e.g. Aarav Mehta"
          {...register("fullName")}
        />
        {errors.fullName && (
          <p className="text-xs text-red-600">{errors.fullName.message}</p>
        )}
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
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          placeholder="Minimum 8 characters"
          {...register("password")}
        />
        {errors.password && (
          <p className="text-xs text-red-600">{errors.password.message}</p>
        )}
      </div>

      {serverError && (
        <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <Button type="submit" disabled={isSubmitting} className="w-full" size="lg">
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Creating Account...
          </>
        ) : (
          <>
            Create Account
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </Button>

      <p className="pt-2 text-center text-xs text-[#526062]">
        Already a member?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#245B66] hover:underline"
        >
          Sign In
        </Link>
      </p>
    </form>
  );
}

export default function RegisterPage() {
  return (
    <AuthShell
      title="Join ALCOIVIA"
      subtitle="Select your membership category to join India's Alcobev Talent Network."
    >
      <Suspense fallback={<div className="h-80 rounded-3xl bg-white p-7" />}>
        <RegisterFormContent />
      </Suspense>
    </AuthShell>
  );
}
