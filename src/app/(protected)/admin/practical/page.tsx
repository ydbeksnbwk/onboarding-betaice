import React from "react";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, readDemoDb } from "@/lib/demo-store";
import { AdminPracticalClient } from "@/components/AdminPracticalClient";

export default async function AdminPracticalPage() {
  await requireAuth("admin");

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    return <AdminPracticalClient employees={db.employees} />;
  }

  const supabase = await createClient();
  const { data: employees } = await supabase
    .from("employees")
    .select("id, full_name, employee_code")
    .order("full_name", { ascending: true });

  return <AdminPracticalClient employees={employees || []} />;
}
