import React from "react";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, readDemoDb } from "@/lib/demo-store";
import { AdminEmployeesClient } from "@/components/AdminEmployeesClient";

export default async function AdminEmployeesPage() {
  await requireAuth("admin");

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    return (
      <AdminEmployeesClient
        employees={db.employees}
        branches={db.branches.map((b) => ({ id: b.id, name: b.name }))}
      />
    );
  }

  const supabase = await createClient();

  const [{ data: emps }, { data: branches }] = await Promise.all([
    supabase
      .from("employees")
      .select("*, branches(name), users(email, is_active)")
      .order("created_at", { ascending: false }),
    supabase.from("branches").select("id, name").order("name", { ascending: true }),
  ]);

  const formatted = (emps || []).map((e) => ({
    id: e.id,
    user_id: e.user_id,
    employee_code: e.employee_code,
    full_name: e.full_name,
    phone: e.phone,
    shift: e.shift,
    join_date: e.join_date,
    onboarding_status: e.onboarding_status,
    branch_name: (e.branches as unknown as { name?: string } | null)?.name || "UNNES",
    is_active: (e.users as unknown as { is_active?: boolean } | null)?.is_active ?? true,
    email: (e.users as unknown as { email?: string } | null)?.email || "-",
  }));

  return <AdminEmployeesClient employees={formatted} branches={branches || []} />;
}
