import React from "react";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, readDemoDb } from "@/lib/demo-store";
import { DailyReportClient } from "@/components/DailyReportClient";

export default async function DailyReportPage() {
  const auth = await requireAuth();

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const history = db.dailyReports.filter(
      (r) => r.employee_id === (auth.employee?.id || "emp-demo-1")
    );
    return (
      <DailyReportClient
        employeeName={auth.employee?.fullName || auth.user.email}
        branchName={auth.employee?.branchName || "Beta Ice Tube (Cabang UNNES)"}
        defaultShift={auth.employee?.shift || "Shift 1"}
        history={history}
      />
    );
  }

  const supabase = await createClient();

  const { data: history } = auth.employee
    ? await supabase
        .from("daily_reports")
        .select(
          "id, report_date, route_jalur, shift, armada, status, total_qty, total_sales, total_cash_real, revision_notes"
        )
        .eq("employee_id", auth.employee.id)
        .order("report_date", { ascending: false })
        .limit(20)
    : { data: [] };

  return (
    <DailyReportClient
      employeeName={auth.employee?.fullName || auth.user.email}
      branchName={auth.employee?.branchName || "Beta Ice Tube (Cabang UNNES)"}
      defaultShift={auth.employee?.shift || "Shift 1"}
      history={history || []}
    />
  );
}
