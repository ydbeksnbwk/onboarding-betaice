import React from "react";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, readDemoDb } from "@/lib/demo-store";
import { AdminBranchesClient } from "@/components/AdminBranchesClient";

export default async function AdminBranchesPage() {
  await requireAuth("admin");

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    return <AdminBranchesClient branches={db.branches} />;
  }

  const supabase = await createClient();
  const { data: branches } = await supabase
    .from("branches")
    .select("*")
    .order("code", { ascending: true });

  return <AdminBranchesClient branches={branches || []} />;
}
