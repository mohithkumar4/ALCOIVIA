import React from "react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { getCurrentUserContext } from "@/lib/services/auth";

interface PublicLayoutProps {
  children: React.ReactNode;
  transparentHero?: boolean;
}

export async function PublicLayout({
  children,
  transparentHero = false,
}: PublicLayoutProps) {
  const sessionUser = await getCurrentUserContext();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar
        transparentHero={transparentHero}
        dashboardHref={sessionUser?.dashboardHref ?? null}
      />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
