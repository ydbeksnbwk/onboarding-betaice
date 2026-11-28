import React from "react";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, readDemoDb } from "@/lib/demo-store";
import { COMPANY_PROFILE } from "@/lib/beta-ice-data";
import { AdminSettingsClient } from "@/components/AdminSettingsClient";

export default async function AdminSettingsPage() {
  const auth = await requireAuth("admin");

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    return (
      <AdminSettingsClient
        initialLogoUrl={db.logoUrl}
        initialMission={db.companyMission}
        initialAddress={db.companyAddress}
      />
    );
  }

  const supabase = await createClient();

  const { data: compRow } = await supabase
    .from("platform_settings")
    .select("value")
    .eq("key", "company_profile")
    .maybeSingle();

  const comp = (compRow?.value as { mission?: string; address?: string } | null) || {};

  return (
    <AdminSettingsClient
      initialLogoUrl={auth.logoUrl}
      initialMission={comp.mission || COMPANY_PROFILE.mission}
      initialAddress={comp.address || COMPANY_PROFILE.address}
    />
  );
}
