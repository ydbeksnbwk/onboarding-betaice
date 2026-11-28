import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAuthContext } from "@/lib/auth";
import { isSupabaseConfigured, readDemoDb, writeDemoDb } from "@/lib/demo-store";
import { WORK_SIMULATIONS } from "@/lib/beta-ice-data";

export async function POST(request: Request) {
  const auth = await getAuthContext();
  if (!auth || !auth.employee) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { code, selectedActions } = body as {
    code: string;
    selectedActions: Record<string, string>;
  };

  const simDef = WORK_SIMULATIONS.find((s) => s.code === code);
  if (!simDef) {
    return NextResponse.json({ error: "Simulasi tidak ditemukan" }, { status: 404 });
  }

  let correctCount = 0;
  for (const step of simDef.steps) {
    const chosenId = selectedActions[step.id];
    const opt = step.options.find((o) => o.id === chosenId);
    if (opt?.isCorrect) correctCount++;
  }

  const score = Math.round((correctCount / simDef.steps.length) * simDef.maxScore);

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const prev = db.simulationScores[auth.employee.id] || {};
    prev[simDef.code] = Math.max(prev[simDef.code] ?? 0, score);
    db.simulationScores[auth.employee.id] = prev;
    writeDemoDb(db);
    return NextResponse.json({ score, maxScore: simDef.maxScore });
  }

  const supabase = await createClient();

  // Ensure simulation row exists in DB
  let { data: simRow } = await supabase
    .from("simulations")
    .select("id")
    .eq("code", simDef.code)
    .maybeSingle();

  if (!simRow) {
    const { data: inserted } = await supabase
      .from("simulations")
      .insert({
        code: simDef.code,
        title: simDef.title,
        scenario: simDef.scenario,
        instruction: simDef.instruction,
        steps: simDef.steps,
        max_score: simDef.maxScore,
        is_published: true,
      })
      .select("id")
      .single();
    simRow = inserted;
  }

  if (simRow) {
    await supabase.from("simulation_results").insert({
      simulation_id: simRow.id,
      employee_id: auth.employee.id,
      selected_actions: selectedActions,
      score,
      max_score: simDef.maxScore,
      feedback:
        score === simDef.maxScore
          ? "Sempurna! Semua tindakan sesuai SOP Beta Ice."
          : "Sebagian tindakan perlu diperbaiki sesuai pembahasan.",
    });

    await supabase.from("audit_logs").insert({
      user_id: auth.user.id,
      actor_name: auth.employee.fullName,
      action: "COMPLETE_SIMULATION",
      entity_type: "simulation",
      entity_id: simRow.id,
      details: { code: simDef.code, score },
    });
  }

  return NextResponse.json({ score, maxScore: simDef.maxScore });
}
