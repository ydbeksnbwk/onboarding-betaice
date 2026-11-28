import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAuthContext } from "@/lib/auth";
import { isSupabaseConfigured, readDemoDb, writeDemoDb } from "@/lib/demo-store";
import { DEFAULT_QUIZZES } from "@/lib/beta-ice-data";

export async function POST(request: Request) {
  const auth = await getAuthContext();
  if (!auth || !auth.employee) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { quizKey, answers } = body as {
    quizKey: string;
    answers: Record<string, string>;
  };

  const defaultQuiz = DEFAULT_QUIZZES[quizKey];

  if (!isSupabaseConfigured()) {
    if (!defaultQuiz) {
      return NextResponse.json({ error: "Quiz tidak ditemukan" }, { status: 404 });
    }
    let score = 0;
    let maxScore = 0;
    const breakdown = defaultQuiz.questions.map((q) => {
      const pts = q.points || 10;
      maxScore += pts;
      const chosen = answers[q.id] || "";
      const isCorrect = chosen === q.correctAnswer;
      if (isCorrect) score += pts;
      return {
        questionId: q.id,
        chosen,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        isCorrect,
      };
    });
    const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
    const passed = percentage >= defaultQuiz.passingGrade;
    const db = readDemoDb();
    db.quizAttempts.push({
      id: `qa-${Date.now()}`,
      employee_id: auth.employee.id,
      quiz_key: quizKey,
      is_final_assessment: defaultQuiz.isFinalAssessment,
      percentage,
      passed,
      submitted_at: new Date().toISOString(),
    });
    writeDemoDb(db);
    return NextResponse.json({
      score,
      maxScore,
      percentage,
      passed,
      passingGrade: defaultQuiz.passingGrade,
      showCorrectAnswers: true,
      breakdown,
    });
  }

  const supabase = await createClient();

  // Check if quiz exists in DB by title or id, or fallback to DEFAULT_QUIZZES

  let dbQuizId: string | null = null;
  let passingGrade = defaultQuiz?.passingGrade ?? 75;
  let maxAttempts = defaultQuiz?.maxAttempts ?? 3;
  let showCorrectAnswers = true;
  let questions = defaultQuiz?.questions ?? [];

  // Try loading DB quiz if quizKey is a UUID
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(quizKey);
  if (isUuid) {
    const { data: qRow } = await supabase
      .from("quizzes")
      .select("*, quiz_questions(*)")
      .eq("id", quizKey)
      .maybeSingle();
    if (qRow) {
      dbQuizId = qRow.id;
      passingGrade = qRow.passing_grade;
      maxAttempts = qRow.max_attempts;
      showCorrectAnswers = qRow.show_correct_answers;
      questions = (qRow.quiz_questions || []).map((qq: Record<string, unknown>) => ({
        id: qq.id as string,
        questionType: qq.question_type as "multiple_choice",
        questionText: qq.question_text as string,
        options: (qq.options as string[]) || [],
        correctAnswer: qq.correct_answer as string,
        explanation: (qq.explanation as string) || "",
        points: Number(qq.points || 10),
      }));
    }
  } else if (defaultQuiz) {
    // Ensure default quiz exists in DB so attempts can be stored
    const { data: existingQuiz } = await supabase
      .from("quizzes")
      .select("id, passing_grade, max_attempts, show_correct_answers")
      .eq("title", defaultQuiz.title)
      .maybeSingle();

    if (existingQuiz) {
      dbQuizId = existingQuiz.id;
      passingGrade = existingQuiz.passing_grade;
      maxAttempts = existingQuiz.max_attempts;
      showCorrectAnswers = existingQuiz.show_correct_answers;
    } else {
      const { data: created } = await supabase
        .from("quizzes")
        .insert({
          title: defaultQuiz.title,
          description: defaultQuiz.description,
          is_final_assessment: defaultQuiz.isFinalAssessment,
          passing_grade: defaultQuiz.passingGrade,
          duration_minutes: defaultQuiz.durationMinutes,
          max_attempts: defaultQuiz.maxAttempts,
          show_correct_answers: true,
          is_published: true,
        })
        .select("id")
        .single();
      if (created) {
        dbQuizId = created.id;
        await supabase.from("quiz_questions").insert(
          defaultQuiz.questions.map((q, idx) => ({
            quiz_id: created.id,
            question_type: q.questionType,
            question_text: q.questionText,
            options: q.options,
            correct_answer: q.correctAnswer,
            explanation: q.explanation,
            points: q.points,
            sort_order: idx + 1,
          }))
        );
      }
    }
  }

  if (!dbQuizId || questions.length === 0) {
    return NextResponse.json({ error: "Quiz tidak ditemukan" }, { status: 404 });
  }

  // Check attempts count
  const { count: attemptCount } = await supabase
    .from("quiz_attempts")
    .select("*", { count: "exact", head: true })
    .eq("quiz_id", dbQuizId)
    .eq("employee_id", auth.employee.id);

  if ((attemptCount ?? 0) >= maxAttempts) {
    return NextResponse.json(
      { error: `Batas maksimal percobaan (${maxAttempts}x) telah tercapai.` },
      { status: 400 }
    );
  }

  let score = 0;
  let maxScore = 0;
  const breakdown = questions.map((q) => {
    const pts = q.points || 10;
    maxScore += pts;
    const chosen = answers[q.id] || "";
    const isCorrect = chosen === q.correctAnswer;
    if (isCorrect) score += pts;
    return {
      questionId: q.id,
      chosen,
      correctAnswer: showCorrectAnswers ? q.correctAnswer : undefined,
      explanation: showCorrectAnswers ? q.explanation : undefined,
      isCorrect,
    };
  });

  const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
  const passed = percentage >= passingGrade;

  await supabase.from("quiz_attempts").insert({
    quiz_id: dbQuizId,
    employee_id: auth.employee.id,
    attempt_number: (attemptCount ?? 0) + 1,
    answers,
    score,
    max_score: maxScore,
    percentage,
    passed,
  });

  await supabase.from("audit_logs").insert({
    user_id: auth.user.id,
    actor_name: auth.employee.fullName,
    action: "SUBMIT_QUIZ",
    entity_type: "quiz",
    entity_id: dbQuizId,
    details: { percentage, passed },
  });

  return NextResponse.json({
    score,
    maxScore,
    percentage,
    passed,
    passingGrade,
    showCorrectAnswers,
    breakdown,
  });
}
