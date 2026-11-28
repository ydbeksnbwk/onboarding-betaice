import React, { Suspense } from "react";
import { requireAuth } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";

async function ProtectedShell({ children }: { children: React.ReactNode }) {
  const auth = await requireAuth();
  return <AppShell auth={auth}>{children}</AppShell>;
}

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F5F8FC] text-sm text-[#092C5C] font-medium">
          Memuat Beta Ice Academy...
        </div>
      }
    >
      <ProtectedShell>{children}</ProtectedShell>
    </Suspense>
  );
}
