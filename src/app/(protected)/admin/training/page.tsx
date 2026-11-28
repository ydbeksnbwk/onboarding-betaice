import React from "react";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, readDemoDb } from "@/lib/demo-store";
import { AdminTrainingClient } from "@/components/AdminTrainingClient";

export default async function AdminTrainingPage() {
  await requireAuth("admin");

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    return <AdminTrainingClient modules={db.modules} sops={db.sops} />;
  }

  const supabase = await createClient();

  const [{ data: modules }, { data: sops }] = await Promise.all([
    supabase.from("training_modules").select("*").order("sort_order", { ascending: true }),
    supabase.from("sop_documents").select("*").order("created_at", { ascending: false }),
  ]);

  return <AdminTrainingClient modules={modules || []} sops={sops || []} />;
}
