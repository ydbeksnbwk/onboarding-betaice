import React from "react";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/demo-store";
import { DEFAULT_QUIZZES } from "@/lib/beta-ice-data";
import { AdminQuizzesClient } from "@/components/AdminQuizzesClient";

export default async function AdminQuizzesPage() {
  await requireAuth("admin");

  if (!isSupabaseConfigured()) {
    const demoQuizzes = Object.values(DEFAULT_QUIZZES).map((q) => ({
      id: q.id,
      title: q.title,
      is_final_assessment: q.isFinalAssessment,
      passing_grade: q.passingGrade,
      duration_minutes: q.durationMinutes,
      max_attempts: q.maxAttempts,
    }));
    return <AdminQuizzesClient quizzes={demoQuizzes} />;
  }

  const supabase = await createClient();
  const { data: quizzes } = await supabase
    .from("quizzes")
    .select("id, title, is_final_assessment, passing_grade, duration_minutes, max_attempts")
    .order("is_final_assessment", { ascending: true });

  return <AdminQuizzesClient quizzes={quizzes || []} />;
}
