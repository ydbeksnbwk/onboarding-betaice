import React from "react";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, readDemoDb } from "@/lib/demo-store";
import { AdminCertificatesClient } from "@/components/AdminCertificatesClient";

export default async function AdminCertificatesPage() {
  await requireAuth("admin");

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    return (
      <AdminCertificatesClient
        employees={db.employees}
        certificates={db.certificates}
      />
    );
  }

  const supabase = await createClient();

  const [{ data: employees }, { data: certificates }] = await Promise.all([
    supabase
      .from("employees")
      .select("id, full_name, employee_code, onboarding_status")
      .order("full_name", { ascending: true }),
    supabase.from("certificates").select("*").order("created_at", { ascending: false }),
  ]);

  return (
    <AdminCertificatesClient
      employees={employees || []}
      certificates={certificates || []}
    />
  );
}
