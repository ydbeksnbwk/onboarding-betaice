import React from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Award,
  FileSpreadsheet,
  ArrowRight,
  GraduationCap,
  CheckSquare,
  MapPin,
  Calendar,
  Briefcase,
  Megaphone,
} from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, readDemoDb } from "@/lib/demo-store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDateId } from "@/lib/utils";

export default async function EmployeeDashboardPage() {
  const auth = await requireAuth();
  const emp = auth.employee;

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const moduleList = db.modules;
    const completedNums = new Set(db.completedModules[emp?.id || "emp-demo-1"] || []);
    const completedModuleIds = new Set(
      moduleList.filter((m) => completedNums.has(m.module_number)).map((m) => m.id)
    );
    const totalModules = moduleList.length;
    const completedCount = completedModuleIds.size;
    const remainingCount = Math.max(0, totalModules - completedCount);
    const progressPercent = Math.round((completedCount / totalModules) * 100);
    const attempts = db.quizAttempts.filter((a) => a.employee_id === emp?.id);
    const avgQuizScore =
      attempts.length > 0
        ? Math.round(attempts.reduce((s, a) => s + a.percentage, 0) / attempts.length)
        : 0;
    const finalPassed = attempts.some((a) => a.is_final_assessment && a.passed);
    const practical = db.practicalAssessments.find((p) => p.employee_id === emp?.id) || null;
    const certificate = db.certificates.find((c) => c.employee_id === emp?.id) || null;
    const reportList = db.dailyReports.filter((r) => r.employee_id === emp?.id);
    const nextModule = moduleList.find((m) => !completedModuleIds.has(m.id)) || moduleList[0];
    const draftReports = reportList.filter((r) => r.status === "Draft").length;
    const revisionReports = reportList.filter((r) => r.status === "Revision Required").length;
    const approvedReports = reportList.filter((r) => r.status === "Approved").length;
    const announcements = [
      {
        id: "demo-ann-1",
        title: "Mode Demo Lokal Aktif",
        content: "Seluruh modul, simulasi, quiz, dan laporan operasional dapat dicoba langsung dan tersimpan otomatis secara lokal.",
      },
    ];
    return renderDashboard({
      auth,
      emp,
      announcements,
      progressPercent,
      completedCount,
      remainingCount,
      totalModules,
      avgQuizScore,
      attemptsCount: attempts.length,
      finalPassed,
      practical,
      nextModule,
      completedModuleIds,
      moduleList,
      certificate,
      draftReports,
      revisionReports,
      approvedReports,
    });
  }

  const supabase = await createClient();

  const [
    { data: modules },
    { data: progressRows },
    { data: quizAttempts },
    { data: practical },
    { data: certificate },
    { data: dailyReports },
    { data: announcements },
  ] = await Promise.all([
    supabase
      .from("training_modules")
      .select("id, module_number, slug, title, subtitle, estimated_minutes, is_required")
      .eq("is_published", true)
      .order("sort_order", { ascending: true }),
    emp
      ? supabase
          .from("lesson_progress")
          .select("module_id, is_completed, last_accessed_at")
          .eq("employee_id", emp.id)
      : Promise.resolve({ data: [] }),
    emp
      ? supabase
          .from("quiz_attempts")
          .select("quiz_id, percentage, passed, quizzes(is_final_assessment)")
          .eq("employee_id", emp.id)
      : Promise.resolve({ data: [] }),
    emp
      ? supabase
          .from("practical_assessments")
          .select("overall_status, total_score, max_score")
          .eq("employee_id", emp.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    emp
      ? supabase
          .from("certificates")
          .select("certificate_number, status, graduation_date")
          .eq("employee_id", emp.id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    emp && emp.dailyReportEnabled
      ? supabase
          .from("daily_reports")
          .select("id, report_date, shift, status, total_sales")
          .eq("employee_id", emp.id)
          .order("report_date", { ascending: false })
          .limit(5)
      : Promise.resolve({ data: [] }),
    supabase
      .from("announcements")
      .select("id, title, content, priority, created_at")
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .limit(3),
  ]);

  const moduleList = modules || [];
  const completedModuleIds = new Set(
    (progressRows || []).filter((p) => p.is_completed).map((p) => p.module_id)
  );
  const totalModules = moduleList.length || 9;
  const completedCount = completedModuleIds.size;
  const remainingCount = Math.max(0, totalModules - completedCount);
  const progressPercent = totalModules > 0 ? Math.round((completedCount / totalModules) * 100) : 0;

  const attempts = quizAttempts || [];
  const avgQuizScore =
    attempts.length > 0
      ? Math.round(
          attempts.reduce((sum, a) => sum + Number(a.percentage || 0), 0) / attempts.length
        )
      : 0;

  const finalPassed = attempts.some(
    (a) =>
      (a.quizzes as unknown as { is_final_assessment?: boolean } | null)?.is_final_assessment &&
      a.passed
  );

  // Continue Learning: first incomplete module or last accessed
  const nextModule =
    moduleList.find((m) => !completedModuleIds.has(m.id)) || moduleList[0];

  const reportList = dailyReports || [];
  const draftReports = reportList.filter((r) => r.status === "Draft").length;
  const revisionReports = reportList.filter((r) => r.status === "Revision Required").length;
  const approvedReports = reportList.filter((r) => r.status === "Approved").length;

  return renderDashboard({
    auth,
    emp,
    announcements: announcements || [],
    progressPercent,
    completedCount,
    remainingCount,
    totalModules,
    avgQuizScore,
    attemptsCount: attempts.length,
    finalPassed,
    practical,
    nextModule,
    completedModuleIds,
    moduleList,
    certificate,
    draftReports,
    revisionReports,
    approvedReports,
  });
}

function renderDashboard({
  auth,
  emp,
  announcements,
  progressPercent,
  completedCount,
  remainingCount,
  totalModules,
  avgQuizScore,
  attemptsCount,
  finalPassed,
  practical,
  nextModule,
  completedModuleIds,
  moduleList,
  certificate,
  draftReports,
  revisionReports,
  approvedReports,
}: {
  auth: Awaited<ReturnType<typeof requireAuth>>;
  emp: Awaited<ReturnType<typeof requireAuth>>["employee"];
  announcements: { id: string; title: string; content: string }[];
  progressPercent: number;
  completedCount: number;
  remainingCount: number;
  totalModules: number;
  avgQuizScore: number;
  attemptsCount: number;
  finalPassed: boolean;
  practical: { overall_status: string; total_score: number; max_score: number } | null;
  nextModule: { id: string; module_number: number; slug: string; title: string; subtitle: string | null; estimated_minutes: number } | undefined;
  completedModuleIds: Set<string>;
  moduleList: { id: string; module_number: number; slug: string; title: string; subtitle: string | null; estimated_minutes: number }[];
  certificate: { certificate_number: string } | null;
  draftReports: number;
  revisionReports: number;
  approvedReports: number;
}) {
  return (
    <div className="space-y-6">
      {/* Clean Executive Header */}
      <div className="rounded-2xl bg-white border border-slate-200/80 p-5 sm:p-6 shadow-[0_1px_2px_rgba(9,44,92,0.04)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-xl bg-[#092C5C] text-white flex items-center justify-center text-lg font-bold shrink-0 overflow-hidden">
              {emp?.avatarUrl ? (
                <img src={emp.avatarUrl} alt={emp.fullName} className="h-full w-full object-cover" />
              ) : (
                (emp?.fullName || auth.user.email).charAt(0).toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wider text-[#1D70B7] uppercase">
                Welcome to Beta Ice Academy
              </p>
              <h1 className="text-lg sm:text-xl font-bold text-[#092C5C] truncate">
                {emp?.fullName || auth.user.email}
              </h1>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                  {emp?.position || "Sales Delivery"} • {emp?.shift || "Shift 1"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {emp?.branchName || "Cabang UNNES"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  {formatDateId(emp?.joinDate)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center sm:flex-col sm:items-end justify-between gap-1.5 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
            <span className="text-[11px] text-slate-400 font-medium">Status Onboarding</span>
            <Badge
              variant={emp?.onboardingStatus === "Completed" ? "success" : "default"}
              className="px-2.5 py-1 text-xs font-semibold"
            >
              {emp?.onboardingStatus || "In Progress"}
            </Badge>
          </div>
        </div>
      </div>

      {/* Announcements (Subtle Strip) */}
      {announcements && announcements.length > 0 && (
        <div className="space-y-2">
          {announcements.map((a) => (
            <div
              key={a.id}
              className="rounded-xl bg-white border border-l-4 border-l-[#1D70B7] border-slate-200/80 px-4 py-3 flex items-start gap-3"
            >
              <Megaphone className="h-4 w-4 text-[#1D70B7] shrink-0 mt-0.5" />
              <div className="text-xs">
                <span className="font-semibold text-[#092C5C]">{a.title}: </span>
                <span className="text-slate-600">{a.content}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Training Overview KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Progres Modul</p>
              <BookOpen className="h-4 w-4 text-[#1D70B7]" />
            </div>
            <p className="text-2xl font-bold text-[#092C5C] mt-1.5 tabular-nums">
              {progressPercent}%
            </p>
            <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2.5 overflow-hidden">
              <div
                className="h-full bg-[#1D70B7] rounded-full transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-2 tabular-nums">
              {completedCount}/{totalModules} selesai • {remainingCount} tersisa
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Rata-rata Quiz</p>
              <GraduationCap className="h-4 w-4 text-[#1D70B7]" />
            </div>
            <p className="text-2xl font-bold text-[#092C5C] mt-1.5 tabular-nums">
              {avgQuizScore}
            </p>
            <p className="text-[11px] text-slate-400 mt-2">
              Dari {attemptsCount} percobaan quiz
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Final Assessment</p>
              <Award className="h-4 w-4 text-[#1D70B7]" />
            </div>
            <div className="mt-2">
              <Badge variant={finalPassed ? "success" : "warning"}>
                {finalPassed ? "Lulus" : "Belum Lulus"}
              </Badge>
            </div>
            <p className="text-[11px] text-slate-400 mt-2.5">
              Syarat wajib kelulusan
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500">Praktik Lapangan</p>
              <CheckSquare className="h-4 w-4 text-[#1D70B7]" />
            </div>
            <div className="mt-2">
              <Badge
                variant={
                  practical?.overall_status === "Passed"
                    ? "success"
                    : practical?.overall_status === "Needs Improvement"
                    ? "danger"
                    : "outline"
                }
              >
                {practical?.overall_status || "Not Assessed"}
              </Badge>
            </div>
            <p className="text-[11px] text-slate-400 mt-2.5 tabular-nums">
              {practical
                ? `Skor: ${practical.total_score}/${practical.max_score}`
                : "Menunggu evaluasi trainer"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Continue Learning & My Daily Report */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Continue Learning</CardTitle>
            <CardDescription>Materi berikutnya dalam alur onboarding Anda</CardDescription>
          </CardHeader>
          <CardContent>
            {nextModule ? (
              <div className="rounded-xl border border-slate-200 bg-[#F5F8FC] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <span className="text-[10px] font-bold tracking-wider uppercase text-[#1D70B7]">
                    Module {String(nextModule.module_number).padStart(2, "0")} •{" "}
                    {nextModule.estimated_minutes} menit
                  </span>
                  <h4 className="text-sm sm:text-base font-bold text-[#092C5C] mt-1">
                    {nextModule.title}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">{nextModule.subtitle}</p>
                </div>
                <Link
                  href={`/modules/${nextModule.slug}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#092C5C] hover:bg-[#1D70B7] text-white text-xs font-semibold px-4 py-2.5 transition-colors shrink-0"
                >
                  Lanjutkan
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <p className="text-xs text-slate-500">Semua modul telah tersedia di Learning Path.</p>
            )}

            <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#092C5C]">Pencapaian &amp; Sertifikat</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {certificate
                    ? `Sertifikat Terbit: ${certificate.certificate_number}`
                    : "Selesaikan seluruh modul, ujian, dan praktik lapangan untuk sertifikat."}
                </p>
              </div>
              <Link
                href="/certificate"
                className="text-xs font-semibold text-[#1D70B7] hover:text-[#092C5C] inline-flex items-center gap-1"
              >
                Detail Sertifikat <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-4 w-4 text-[#1D70B7]" />
              My Daily Report
            </CardTitle>
            <CardDescription>Ringkasan laporan operasional harian</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {emp?.dailyReportEnabled ? (
              <>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-[#F5F8FC] p-2.5 border border-slate-200/60">
                    <p className="text-lg font-bold text-[#092C5C] tabular-nums">{draftReports}</p>
                    <p className="text-[10px] text-slate-500">Draft</p>
                  </div>
                  <div className="rounded-xl bg-amber-50/70 p-2.5 border border-amber-200/60">
                    <p className="text-lg font-bold text-amber-700 tabular-nums">{revisionReports}</p>
                    <p className="text-[10px] text-amber-700">Revisi</p>
                  </div>
                  <div className="rounded-xl bg-emerald-50/70 p-2.5 border border-emerald-200/60">
                    <p className="text-lg font-bold text-emerald-700 tabular-nums">{approvedReports}</p>
                    <p className="text-[10px] text-emerald-700">Disetujui</p>
                  </div>
                </div>
                <Link
                  href="/daily-report"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D70B7] hover:bg-[#092C5C] text-white text-xs font-semibold px-4 py-2.5 transition-colors"
                >
                  Buka Laporan Harian
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            ) : (
              <p className="text-xs text-slate-500">
                Fitur laporan operasional belum diaktifkan untuk akun Anda.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* My Learning Path (Clean List/Grid) */}
      <Card>
        <CardHeader>
          <CardTitle>My Learning Path (9 Modul Onboarding)</CardTitle>
          <CardDescription>
            Urutan pembelajaran wajib Sales Delivery Beta Ice Tube
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {moduleList.map((mod) => {
              const done = completedModuleIds.has(mod.id);
              return (
                <Link
                  key={mod.id}
                  href={`/modules/${mod.slug}`}
                  className="group rounded-xl border border-slate-200/80 bg-white hover:border-[#1D70B7] hover:bg-[#F5F8FC]/60 transition-all p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[10px] font-bold tracking-wider uppercase text-[#1D70B7]">
                        Modul {String(mod.module_number).padStart(2, "0")}
                      </span>
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Clock className="h-4 w-4 text-slate-300 group-hover:text-[#1D70B7]" />
                      )}
                    </div>
                    <h4 className="text-[13px] font-semibold text-[#092C5C] group-hover:text-[#1D70B7]">
                      {mod.title}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{mod.subtitle}</p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{mod.estimated_minutes} menit</span>
                    <span className="font-medium text-[#1D70B7] inline-flex items-center gap-1">
                      {done ? "Tinjau" : "Buka"} <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
