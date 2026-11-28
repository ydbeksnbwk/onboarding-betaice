import React from "react";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, readDemoDb } from "@/lib/demo-store";
import { AdminReportsClient } from "@/components/AdminReportsClient";

export default async function AdminReportsPage() {
  await requireAuth("admin");

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    return <AdminReportsClient reports={db.dailyReports} />;
  }

  const supabase = await createClient();

  const { data } = await supabase
    .from("daily_reports")
    .select("*, employees(full_name), branches(name)")
    .order("report_date", { ascending: false })
    .limit(50);

  const formatted = (data || []).map((r) => ({
    id: r.id,
    report_date: r.report_date,
    employee_name: (r.employees as unknown as { full_name?: string } | null)?.full_name || "Sales",
    branch_name: (r.branches as unknown as { name?: string } | null)?.name || "UNNES",
    route_jalur: r.route_jalur,
    shift: r.shift,
    armada: r.armada,
    status: r.status,
    total_qty: r.total_qty,
    total_sales: r.total_sales,
    total_cash_real: r.total_cash_real,
    revision_notes: r.revision_notes,
  }));

  return <AdminReportsClient reports={formatted} />;
}
