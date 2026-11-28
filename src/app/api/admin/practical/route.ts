import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAuthContext } from "@/lib/auth";
import { isSupabaseConfigured, readDemoDb, writeDemoDb } from "@/lib/demo-store";
import { PRACTICAL_CHECKLIST_CRITERIA } from "@/lib/beta-ice-data";

export async function POST(request: Request) {
  const auth = await getAuthContext();
  if (!auth || auth.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { employeeId, evaluatorName, overallStatus, trainerNotes, scores } = body as {
    employeeId: string;
    evaluatorName: string;
    overallStatus: "Not Assessed" | "In Progress" | "Passed" | "Needs Improvement";
    trainerNotes: string;
    scores: number[];
  };

  const totalScore = (scores || []).reduce((s, n) => s + (Number(n) || 0), 0);

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const id = `prac-${Date.now()}`;
    db.practicalAssessments = db.practicalAssessments.filter((p) => p.employee_id !== employeeId);
    db.practicalAssessments.push({
      id,
      employee_id: employeeId,
      evaluator_name: evaluatorName || "Trainer Beta Ice",
      assessment_date: new Date().toISOString().slice(0, 10),
      overall_status: overallStatus,
      total_score: totalScore,
      max_score: 140,
      trainer_notes: trainerNotes || null,
      items: PRACTICAL_CHECKLIST_CRITERIA.map((criterion, idx) => {
        const sc = Number(scores?.[idx] ?? 0);
        return {
          item_number: idx + 1,
          criterion,
          status: sc >= 7 ? "Passed" : sc > 0 ? "Needs Improvement" : "Not Assessed",
          score: sc,
          max_score: 10,
          notes: null,
        };
      }),
    });
    writeDemoDb(db);
    return NextResponse.json({ id });
  }

  const supabase = await createClient();

  const { data: assessment, error } = await supabase
    .from("practical_assessments")
    .insert({
      employee_id: employeeId,
      evaluator_id: auth.user.id,
      evaluator_name: evaluatorName || auth.employee?.fullName || "Trainer Beta Ice",
      assessment_date: new Date().toISOString().slice(0, 10),
      overall_status: overallStatus,
      total_score: totalScore,
      max_score: 140,
      passing_threshold: 105,
      trainer_notes: trainerNotes || null,
      approved_at: overallStatus === "Passed" ? new Date().toISOString() : null,
    })
    .select("id")
    .single();

  if (error || !assessment) {
    return NextResponse.json({ error: error?.message || "Gagal menyimpan evaluasi" }, { status: 500 });
  }

  await supabase.from("practical_assessment_items").insert(
    PRACTICAL_CHECKLIST_CRITERIA.map((criterion, idx) => {
      const sc = Number(scores?.[idx] ?? 0);
      return {
        assessment_id: assessment.id,
        item_number: idx + 1,
        criterion,
        status: sc >= 7 ? "Passed" : sc > 0 ? "Needs Improvement" : "Not Assessed",
        score: sc,
        max_score: 10,
      };
    })
  );

  return NextResponse.json({ id: assessment.id });
}
