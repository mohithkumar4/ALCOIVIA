"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Loader2, CheckCircle2, AlertCircle, ArrowRight } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const siteUrl =
        process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;

      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(
        email,
        {
          redirectTo: `${siteUrl}/auth/callback?next=/reset-password`,
        }
      );

      if (resetErr) {
        setError(resetErr.message);
        return;
      }

      setSent(true);
    } catch {
      setError("Unable to send reset instructions.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your registered email to receive a secure password recovery link."
    >
      {sent ? (
        <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700" />
          <h2 className="mt-4 font-display text-xl font-medium text-[#222B2D]">
            Check your inbox
          </h2>
          <p className="mt-2 text-sm text-[#526062]">
            If an account exists for <strong>{email}</strong>, a recovery link
            has been sent.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-block text-xs font-semibold uppercase tracking-wider text-[#245B66] hover:underline"
          >
            Return to Login
          </Link>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-3xl border border-[#E5E8E7] bg-white p-7 shadow-sm"
        >
          <div className="space-y-2">
            <Label htmlFor="email">Registered Email</Label>
            <Input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
            />
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <Button type="submit" disabled={loading} className="w-full" size="lg">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending link...
              </>
            ) : (
              <>
                Send Recovery Link
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>

          <p className="text-center text-xs text-[#526062]">
            Remembered your password?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#245B66] hover:underline"
            >
              Sign In
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}
