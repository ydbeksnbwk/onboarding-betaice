import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAuthContext } from "@/lib/auth";
import { isSupabaseConfigured, readDemoDb, writeDemoDb } from "@/lib/demo-store";

export async function POST(request: Request) {
  const auth = await getAuthContext();
  if (!auth || !auth.employee) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { moduleNumber, isCompleted } = body as {
    moduleNumber: number;
    isCompleted: boolean;
  };

  if (!moduleNumber || moduleNumber < 1 || moduleNumber > 9) {
    return NextResponse.json({ error: "Invalid moduleNumber" }, { status: 400 });
  }

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const list = new Set(db.completedModules[auth.employee.id] || []);
    if (isCompleted) list.add(moduleNumber);
    else list.delete(moduleNumber);
    db.completedModules[auth.employee.id] = Array.from(list);
    writeDemoDb(db);
    return NextResponse.json({ ok: true });
  }

  const supabase = await createClient();

  const { data: mod } = await supabase
    .from("training_modules")
    .select("id")
    .eq("module_number", moduleNumber)
    .single();

  if (!mod) {
    return NextResponse.json({ error: "Module not found" }, { status: 404 });
  }

  // Ensure a default lesson exists for this module or use first lesson
  let { data: lesson } = await supabase
    .from("lessons")
    .select("id")
    .eq("module_id", mod.id)
    .order("sort_order", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!lesson) {
    const { data: createdLesson, error: createErr } = await supabase
      .from("lessons")
      .insert({
        module_id: mod.id,
        title: `Materi Utama Modul ${moduleNumber}`,
        slug: `materi-modul-${moduleNumber}`,
        content_type: "text",
        sort_order: 1,
      })
      .select("id")
      .single();
    if (createErr || !createdLesson) {
      return NextResponse.json({ error: createErr?.message || "Failed to create lesson" }, { status: 500 });
    }
    lesson = createdLesson;
  }

  const { error: upsertErr } = await supabase
    .from("lesson_progress")
    .upsert(
      {
        employee_id: auth.employee.id,
        lesson_id: lesson.id,
        module_id: mod.id,
        is_completed: Boolean(isCompleted),
        progress_percent: isCompleted ? 100 : 50,
        last_accessed_at: new Date().toISOString(),
        completed_at: isCompleted ? new Date().toISOString() : null,
      },
      { onConflict: "employee_id,lesson_id" }
    );

  if (upsertErr) {
    return NextResponse.json({ error: upsertErr.message }, { status: 500 });
  }

  // Update employee onboarding_status to In Progress if Not Started
  if (auth.employee.onboardingStatus === "Not Started") {
    await supabase
      .from("employees")
      .update({ onboarding_status: "In Progress", updated_at: new Date().toISOString() })
      .eq("id", auth.employee.id);
  }

  await supabase.from("audit_logs").insert({
    user_id: auth.user.id,
    actor_name: auth.employee.fullName,
    action: isCompleted ? "COMPLETE_MODULE" : "ACCESS_MODULE",
    entity_type: "training_module",
    entity_id: mod.id,
    details: { moduleNumber },
  });

  return NextResponse.json({ ok: true });
}
