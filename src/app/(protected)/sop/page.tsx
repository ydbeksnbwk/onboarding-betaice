import React from "react";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, readDemoDb } from "@/lib/demo-store";
import { SopViewerClient } from "@/components/SopViewerClient";
import { OFFICIAL_SOP } from "@/lib/beta-ice-data";

export default async function SopPage() {
  await requireAuth();

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const sop = db.sops.find((s) => s.is_active) || db.sops[0];
    return (
      <SopViewerClient
        activeSop={{
          title: sop?.title || OFFICIAL_SOP.documentTitle,
          version: sop?.version || OFFICIAL_SOP.version,
          effectiveDate: sop?.effective_date || "2026-03-01",
          isRamadhan: sop?.is_ramadhan_sop ?? true,
          fileUrl: sop?.file_url || OFFICIAL_SOP.pdfUrl,
        }}
      />
    );
  }

  const supabase = await createClient();

  const { data: sop } = await supabase
    .from("sop_documents")
    .select("*")
    .eq("is_active", true)
    .eq("is_archived", false)
    .order("effective_date", { ascending: false })
    .limit(1)
    .maybeSingle();

  return (
    <SopViewerClient
      activeSop={{
        title: sop?.title || OFFICIAL_SOP.documentTitle,
        version: sop?.version || OFFICIAL_SOP.version,
        effectiveDate: sop?.effective_date || "2026-03-01",
        isRamadhan: sop?.is_ramadhan_sop ?? true,
        fileUrl: sop?.file_url || OFFICIAL_SOP.pdfUrl,
      }}
    />
  );
}
