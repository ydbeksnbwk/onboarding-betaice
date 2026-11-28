import React from "react";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, readDemoDb } from "@/lib/demo-store";
import { CertificateClient } from "@/components/CertificateClient";

export default async function CertificatePage() {
  const auth = await requireAuth();
  const emp = auth.employee;

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const empId = emp?.id || "emp-demo-1";
    const completedCount = (db.completedModules[empId] || []).length;
    const empAttempts = db.quizAttempts.filter((a) => a.employee_id === empId);
    const simCount = Object.keys(db.simulationScores[empId] || {}).length;
    const practiceCount = db.reportPractices.filter((p) => p.employee_id === empId).length;
    const practical = db.practicalAssessments.find((p) => p.employee_id === empId) || null;
    const cert = db.certificates.find((c) => c.employee_id === empId) || null;
    const finalPassed = empAttempts.some((a) => a.is_final_assessment && a.passed);

    const requirements = [
      { label: "1. Menyelesaikan seluruh modul wajib (9 modul)", met: completedCount >= 9 },
      { label: "2. Menyelesaikan quiz pembelajaran", met: empAttempts.some((a) => a.passed) },
      { label: "3. Lulus Final Assessment", met: finalPassed },
      { label: "4. Menyelesaikan simulasi kerja & latihan laporan", met: simCount > 0 && practiceCount > 0 },
      { label: "5. Lulus Praktik Lapangan", met: practical?.overall_status === "Passed" },
      { label: "6. Persetujuan kelulusan Admin / Trainer", met: Boolean(cert) },
    ];
    return <CertificateClient certificate={cert} requirements={requirements} />;
  }

  const supabase = await createClient();

  const [
    { count: completedModules },
    { data: attempts },
    { count: simCount },
    { count: practiceCount },
    { data: practical },
    { data: cert },
  ] = emp
    ? await Promise.all([
        supabase
          .from("lesson_progress")
          .select("*", { count: "exact", head: true })
          .eq("employee_id", emp.id)
          .eq("is_completed", true),
        supabase
          .from("quiz_attempts")
          .select("passed, quizzes(is_final_assessment)")
          .eq("employee_id", emp.id),
        supabase
          .from("simulation_results")
          .select("*", { count: "exact", head: true })
          .eq("employee_id", emp.id),
        supabase
          .from("report_practice")
          .select("*", { count: "exact", head: true })
          .eq("employee_id", emp.id),
        supabase
          .from("practical_assessments")
          .select("overall_status")
          .eq("employee_id", emp.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from("certificates")
          .select("*")
          .eq("employee_id", emp.id)
          .maybeSingle(),
      ])
    : [
        { count: 0 },
        { data: [] },
        { count: 0 },
        { count: 0 },
        { data: null },
        { data: null },
      ];

  const finalPassed = (attempts || []).some(
    (a) =>
      (a.quizzes as unknown as { is_final_assessment?: boolean } | null)?.is_final_assessment &&
      a.passed
  );

  const requirements = [
    { label: "1. Menyelesaikan seluruh modul wajib (9 modul)", met: (completedModules ?? 0) >= 9 },
    { label: "2. Menyelesaikan quiz pembelajaran", met: (attempts || []).some((a) => a.passed) },
    { label: "3. Lulus Final Assessment", met: finalPassed },
    { label: "4. Menyelesaikan simulasi kerja & latihan laporan", met: (simCount ?? 0) > 0 && (practiceCount ?? 0) > 0 },
    { label: "5. Lulus Praktik Lapangan", met: practical?.overall_status === "Passed" },
    { label: "6. Persetujuan kelulusan Admin / Trainer", met: Boolean(cert) },
  ];

  return <CertificateClient certificate={cert} requirements={requirements} />;
}
