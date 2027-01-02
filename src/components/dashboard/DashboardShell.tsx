"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LogOut,
  ExternalLink,
  Menu,
  X,
  Bell,
} from "lucide-react";
import { AlcoiviaLogo } from "@/components/layout/AlcoiviaLogo";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

export interface DashboardTabItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badgeCount?: number;
}

interface DashboardShellProps {
  roleLabel: string;
  userName: string;
  userEmail: string;
  verificationStatus?: string;
  tabs: DashboardTabItem[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  unreadNotifications?: number;
  hidePublicLinks?: boolean;
  logoHref?: string;
  children: React.ReactNode;
}

export function DashboardShell({
  roleLabel,
  userName,
  userEmail,
  verificationStatus,
  tabs,
  activeTab,
  onTabChange,
  unreadNotifications = 0,
  hidePublicLinks = false,
  logoHref = "/",
  children,
}: DashboardShellProps) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen bg-[#F8F6F0]/60 text-[#222B2D]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-72 shrink-0 flex-col justify-between border-r border-[#E5E8E7] bg-white px-5 py-7 lg:flex">
        <div>
          <div className="px-2">
            <AlcoiviaLogo variant="dark" showTagline href={logoHref} />
            <div className="mt-5 flex items-center gap-2">
              <Badge variant="lavender">{roleLabel}</Badge>
              {verificationStatus && (
                <Badge
                  variant={
                    verificationStatus === "verified"
                      ? "success"
                      : verificationStatus === "rejected"
                      ? "destructive"
                      : "warning"
                  }
                >
                  {verificationStatus}
                </Badge>
              )}
            </div>
          </div>

          <nav className="mt-8 space-y-1">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer",
                    active
                      ? "bg-[#245B66] text-white shadow-xs"
                      : "text-[#4C5A5C] hover:bg-[#F0EFF8] hover:text-[#245B66]"
                  )}
                >
                  <span className="flex items-center gap-3">
                    {tab.icon}
                    <span>{tab.label}</span>
                  </span>
                  {typeof tab.badgeCount === "number" && tab.badgeCount > 0 && (
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                        active
                          ? "bg-white/20 text-white"
                          : "bg-[#245B66]/10 text-[#245B66]"
                      )}
                    >
                      {tab.badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-[#E5E8E7] pt-5">
          <div className="px-2">
            <p className="truncate text-sm font-medium text-[#222B2D]">
              {userName || "Allchovine Member"}
            </p>
            <p className="truncate text-xs text-[#6B797B]">{userEmail}</p>
          </div>
          {!hidePublicLinks && (
            <Link
              href="/jobs"
              className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-[#397B86] hover:bg-[#F0EFF8]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Public Opportunities
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Header + Drawer */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#E5E8E7] bg-white/95 px-5 py-3.5 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen((p) => !p)}
              className="rounded-lg p-2 text-[#222B2D] hover:bg-[#F0EFF8] lg:hidden"
              aria-label="Toggle dashboard navigation"
            >
              {sidebarOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
            <div className="lg:hidden">
              <AlcoiviaLogo variant="dark" href={logoHref} />
            </div>
            <div className="hidden lg:block">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#6B797B]">
                {roleLabel} Workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {unreadNotifications > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0EFF8] px-3 py-1 text-xs font-medium text-[#245B66]">
                <Bell className="h-3.5 w-3.5" />
                {unreadNotifications} new
              </span>
            )}
            {!hidePublicLinks && (
              <Link
                href="/"
                className="hidden rounded-full border border-[#DCE1E1] px-4 py-1.5 text-xs font-medium text-[#4C5A5C] hover:border-[#245B66] hover:text-[#245B66] sm:inline-flex"
              >
                View Public Site
              </Link>
            )}
          </div>
        </header>

        {sidebarOpen && (
          <div className="border-b border-[#E5E8E7] bg-white p-4 lg:hidden">
            <nav className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    onTabChange(tab.id);
                    setSidebarOpen(false);
                  }}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium",
                    activeTab === tab.id
                      ? "bg-[#245B66] text-white"
                      : "text-[#4C5A5C] hover:bg-[#F0EFF8]"
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    {tab.icon}
                    {tab.label}
                  </span>
                </button>
              ))}
            </nav>
            <div className="mt-4 flex items-center justify-between border-t border-[#E5E8E7] pt-3">
              <span className="text-xs text-[#6B797B]">{userEmail}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 p-5 sm:p-8 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
