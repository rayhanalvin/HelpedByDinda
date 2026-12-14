"use client";

import * as React from "react";
import Link from "next/link";
import { LogoutButton } from "@/components/shared/LogoutButton";

export default function WaliLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-muted/30">
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link href="/wali/dashboard" className="font-bold text-foreground">Portal Wali</Link>
          <LogoutButton label="Keluar" size="sm" className="text-sm" />
        </div>
      </header>
      <main className="mx-auto max-w-6xl p-4 sm:p-6">{children}</main>
    </div>
  );
}
