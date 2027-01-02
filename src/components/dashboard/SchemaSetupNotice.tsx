import React from "react";
import Link from "next/link";
import { Database, ArrowLeft } from "lucide-react";
import { AlcoiviaLogo } from "@/components/layout/AlcoiviaLogo";

interface SchemaSetupNoticeProps {
  userEmail: string;
  errorMessage?: string;
}

export function SchemaSetupNotice({
  userEmail,
  errorMessage,
}: SchemaSetupNoticeProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F6F0] px-6 py-12">
      <div className="w-full max-w-2xl rounded-3xl border border-[#E5DEC9] bg-white p-8 shadow-sm sm:p-10">
        <AlcoiviaLogo variant="dark" showTagline />

        <div className="mt-8 flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0EFF8] text-[#245B66]">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-light text-[#222B2D]">
              Email verified — Supabase database migrations required
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#526062]">
              You are signed in as <strong>{userEmail}</strong>, but the
              Allchovine PostgreSQL tables have not been created in your Supabase
              project yet.
            </p>
          </div>
        </div>

        {errorMessage && (
          <div className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-900">
            Supabase response: <code>{errorMessage}</code>
          </div>
        )}

        <div className="mt-6 space-y-3 rounded-2xl border border-[#E5E8E7] bg-[#F8F6F0]/60 p-5 text-sm text-[#384547]">
          <p className="font-medium text-[#222B2D]">
            Run these two SQL migration files in your Supabase Dashboard → SQL
            Editor:
          </p>
          <ol className="list-decimal space-y-2 pl-5 text-xs sm:text-sm">
            <li>
              <code>supabase/migrations/0001_initial_schema.sql</code> (creates
              all 18 tables, triggers, and indexes)
            </li>
            <li>
              <code>supabase/migrations/0002_rls_and_storage.sql</code>{" "}
              (enables Row Level Security and creates private storage buckets)
            </li>
          </ol>
          <p className="pt-2 text-xs text-[#526062]">
            Once executed, refresh this page — your dashboard will provision
            your profile automatically.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link
            href="/candidate/dashboard"
            className="inline-flex items-center rounded-full bg-[#245B66] px-6 py-2.5 text-xs font-medium uppercase tracking-wider text-white hover:bg-[#1C4952]"
          >
            Refresh Dashboard
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#245B66] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
