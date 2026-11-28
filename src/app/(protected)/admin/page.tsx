import React from "react";
import Link from "next/link";
import {
  Users,
  Award,
  GraduationCap,
  CheckSquare,
  FileSpreadsheet,
  ArrowRight,
  Clock,
} from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, readDemoDb } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatRupiah } from "@/lib/report-formulas";

export default async function AdminDashboardPage() {
  await requireAuth("admin");

  let empList: { id: string; employee_code: string; full_name: string; shift: string; onboarding_status: string; branch_name: string }[] = [];
  let attempts: { percentage: number; is_final_assessment: boolean }[] = [];
  let passedPracticalEmpIds = new Set<string>();
  let recentReportsList: { id: string; report_date: string; shift: string; status: string; total_sales: number; total_cash_real: number; employee_name: string }[] = [];

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    empList = db.employees.map((e) => ({
      id: e.id,
      employee_code: e.employee_code,
      full_name: e.full_name,
      shift: e.shift,
      onboarding_status: e.onboarding_status,
      branch_name: e.branch_name,
    }));
    attempts = db.quizAttempts.map((a) => ({
      percentage: a.percentage,
      is_final_assessment: a.is_final_assessment,
    }));
    passedPracticalEmpIds = new Set(
      db.practicalAssessments.filter((p) => p.overall_status === "Passed").map((p) => p.employee_id)
    );
    recentReportsList = db.dailyReports.slice(0, 8).map((r) => ({
      id: r.id,
      report_date: r.report_date,
      shift: r.shift,
      status: r.status,
      total_sales: r.total_sales,
      total_cash_real: r.total_cash_real,
      employee_name: r.employee_name,
    }));
  } else {
    const supabase = await createClient();
    const [
      { data: employees },
      { data: quizAttempts },
      { data: practicals },
      { data: recentReports },
    ] = await Promise.all([
      supabase
        .from("employees")
        .select("id, employee_code, full_name, shift, onboarding_status, join_date, branches(name)")
        .order("created_at", { ascending: false }),
      supabase
        .from("quiz_attempts")
        .select("percentage, passed, quizzes(is_final_assessment)"),
      supabase.from("practical_assessments").select("employee_id, overall_status"),
      supabase
        .from("daily_reports")
        .select("id, report_date, shift, status, total_sales, total_cash_real, employees(full_name)")
        .order("report_date", { ascending: false })
        .limit(8),
    ]);

    empList = (employees || []).map((e) => ({
      id: e.id,
      employee_code: e.employee_code,
      full_name: e.full_name,
      shift: e.shift,
      onboarding_status: e.onboarding_status,
      branch_name: (e.branches as unknown as { name?: string } | null)?.name || "UNNES",
    }));
    attempts = (quizAttempts || []).map((a) => ({
      percentage: Number(a.percentage || 0),
      is_final_assessment: Boolean(
        (a.quizzes as unknown as { is_final_assessment?: boolean } | null)?.is_final_assessment
      ),
    }));
    passedPracticalEmpIds = new Set(
      (practicals || []).filter((p) => p.overall_status === "Passed").map((p) => p.employee_id)
    );
    recentReportsList = (recentReports || []).map((r) => ({
      id: r.id,
      report_date: r.report_date,
      shift: r.shift,
      status: r.status,
      total_sales: r.total_sales,
      total_cash_real: r.total_cash_real,
      employee_name: (r.employees as unknown as { full_name?: string } | null)?.full_name || "Sales",
    }));
  }

  const totalSales = empList.length;
  const newEmployees = empList.filter((e) => e.onboarding_status === "Not Started").length;
  const inProgress = empList.filter(
    (e) => e.onboarding_status === "In Progress" || e.onboarding_status === "Waiting for Assessment"
  ).length;
  const completed = empList.filter((e) => e.onboarding_status === "Completed").length;
  const notPassed = empList.filter((e) => e.onboarding_status !== "Completed").length;

  const avgQuiz =
    attempts.length > 0
      ? Math.round(attempts.reduce((s, a) => s + a.percentage, 0) / attempts.length)
      : 0;

  const finalAttempts = attempts.filter((a) => a.is_final_assessment);
  const avgFinal =
    finalAttempts.length > 0
      ? Math.round(
          finalAttempts.reduce((s, a) => s + a.percentage, 0) / finalAttempts.length
        )
      : 0;

  const pendingPractical = empList.filter((e) => !passedPracticalEmpIds.has(e.id)).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="navy" className="mb-1.5">ADMIN / HR MONITORING</Badge>
          <h1 className="text-2xl font-bold text-[#092C5C]">Admin Dashboard</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Pantau progres onboarding, nilai evaluasi, praktik lapangan, dan laporan harian Sales Delivery
          </p>
        </div>
        <Link
          href="/admin/employees"
          className="inline-flex items-center gap-2 rounded-xl bg-[#092C5C] hover:bg-[#1D70B7] text-white text-xs font-semibold px-4 py-2.5 shrink-0"
        >
          <Users className="h-4 w-4" /> Kelola Karyawan
        </Link>
      </div>

      {/* 8 KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Sales Delivery", val: totalSales, icon: Users },
          { label: "Karyawan Baru (Belum Mulai)", val: newEmployees, icon: Clock },
          { label: "Dalam Proses Onboarding", val: inProgress, icon: GraduationCap },
          { label: "Lulus Onboarding", val: completed, icon: Award },
          { label: "Belum Lulus", val: notPassed, icon: Clock },
          { label: "Rata-rata Nilai Quiz", val: `${avgQuiz}%`, icon: GraduationCap },
          { label: "Rata-rata Final Test", val: `${avgFinal}%`, icon: Award },
          { label: "Praktik Belum Selesai", val: pendingPractical, icon: CheckSquare },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <Card key={k.label}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-medium text-slate-500">{k.label}</p>
                  <Icon className="h-4 w-4 text-[#1D70B7]" />
                </div>
                <p className="text-2xl font-bold text-[#092C5C] mt-2">{k.val}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Employee Onboarding Status */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Progres Karyawan Terbaru</CardTitle>
              <CardDescription>Status onboarding Sales Delivery</CardDescription>
            </div>
            <Link href="/admin/employees" className="text-xs font-semibold text-[#1D70B7] hover:underline inline-flex items-center gap-1">
              Semua <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-left">
                  <th className="py-2 pr-2">Nama</th>
                  <th className="py-2 pr-2">Cabang / Shift</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {empList.slice(0, 8).map((e) => (
                  <tr key={e.id}>
                    <td className="py-2.5 pr-2 font-semibold text-[#092C5C]">
                      {e.full_name}
                      <span className="block text-[10px] font-normal text-slate-400">{e.employee_code}</span>
                    </td>
                    <td className="py-2.5 pr-2 text-slate-600">
                      {e.branch_name} • {e.shift}
                    </td>
                    <td className="py-2.5">
                      <Badge variant={e.onboarding_status === "Completed" ? "success" : "default"}>
                        {e.onboarding_status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Recent Operational Reports */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4 text-[#1D70B7]" /> Laporan Operasional Terbaru
              </CardTitle>
              <CardDescription>Perlu pemeriksaan &amp; persetujuan Admin</CardDescription>
            </div>
            <Link href="/admin/reports" className="text-xs font-semibold text-[#1D70B7] hover:underline inline-flex items-center gap-1">
              Kelola <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-left">
                  <th className="py-2 pr-2">Tanggal &amp; Sales</th>
                  <th className="py-2 pr-2">Penjualan</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentReportsList.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 pr-2">
                      <p className="font-semibold text-[#092C5C]">
                        {r.employee_name}
                      </p>
                      <p className="text-[10px] text-slate-400">{r.report_date} • {r.shift}</p>
                    </td>
                    <td className="py-2.5 pr-2 font-semibold">
                      {formatRupiah(r.total_sales)}
                      <span className="block text-[10px] text-slate-400">Cash: {formatRupiah(r.total_cash_real)}</span>
                    </td>
                    <td className="py-2.5">
                      <Badge
                        variant={
                          r.status === "Approved"
                            ? "success"
                            : r.status === "Revision Required"
                            ? "danger"
                            : "default"
                        }
                      >
                        {r.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
