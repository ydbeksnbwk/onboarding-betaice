"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, CheckCircle2, XCircle, Loader2, Clock, Award } from "lucide-react";
import { DEFAULT_QUIZZES } from "@/lib/beta-ice-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function QuizzesClient({ initialQuizKey }: { initialQuizKey?: string }) {
  const router = useRouter();
  const keys = Object.keys(DEFAULT_QUIZZES);
  const [selectedKey, setSelectedKey] = useState(
    initialQuizKey && DEFAULT_QUIZZES[initialQuizKey] ? initialQuizKey : "final-assessment"
  );
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    score: number;
    maxScore: number;
    percentage: number;
    passed: boolean;
    passingGrade: number;
    breakdown: {
      questionId: string;
      chosen: string;
      correctAnswer?: string;
      explanation?: string;
      isCorrect: boolean;
    }[];
  } | null>(null);

  const quiz = DEFAULT_QUIZZES[selectedKey];

  function switchQuiz(key: string) {
    setSelectedKey(key);
    setAnswers({});
    setResult(null);
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/quizzes/attempt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizKey: selectedKey, answers }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Gagal mengirim jawaban.");
      } else {
        setResult(json);
        router.refresh();
      }
    } finally {
      setSubmitting(false);
    }
  }

  const allAnswered = quiz.questions.every((q) => Boolean(answers[q.id]));

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-[#092C5C]">Quiz &amp; Final Assessment</h1>
        <p className="text-xs text-slate-500 mt-1">
          Evaluasi pemahaman materi onboarding Sales Delivery Beta Ice Academy
        </p>
      </div>

      {/* Quiz Selector */}
      <div className="flex flex-wrap gap-2">
        {keys.map((k) => (
          <button
            key={k}
            onClick={() => switchQuiz(k)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              selectedKey === k
                ? "bg-[#092C5C] text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-[#DFF3FF]/50"
            }`}
          >
            {DEFAULT_QUIZZES[k].isFinalAssessment ? "Module 09: Final Assessment" : DEFAULT_QUIZZES[k].title}
          </button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant={quiz.isFinalAssessment ? "navy" : "ice"}>
              {quiz.isFinalAssessment ? "FINAL ASSESSMENT" : "MODULE QUIZ"}
            </Badge>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5" /> {quiz.durationMinutes} menit • Passing Grade:{" "}
              <strong>{quiz.passingGrade}%</strong> • Maks {quiz.maxAttempts}x percobaan
            </div>
          </div>
          <CardTitle className="text-lg mt-2 flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-[#1D70B7]" /> {quiz.title}
          </CardTitle>
          <CardDescription>{quiz.description}</CardDescription>
        </CardHeader>

        <CardContent>
          {error && (
            <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
              {error}
            </div>
          )}

          {result && (
            <div
              className={`mb-6 rounded-2xl p-5 border ${
                result.passed
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-amber-50 border-amber-200 text-amber-900"
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Award className="h-8 w-8 text-[#092C5C]" />
                  <div>
                    <p className="text-sm font-bold">
                      Status: {result.passed ? "LULUS" : "BELUM LULUS"}
                    </p>
                    <p className="text-xs mt-0.5">
                      Skor Anda: <strong>{result.percentage}%</strong> ({result.score}/{result.maxScore} poin) • Syarat lulus: {result.passingGrade}%
                    </p>
                  </div>
                </div>
                <Badge variant={result.passed ? "success" : "danger"}>
                  {result.passed ? "PASSED" : "NEEDS RETRY"}
                </Badge>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {quiz.questions.map((q, idx) => {
              const itemResult = result?.breakdown.find((b) => b.questionId === q.id);
              return (
                <div key={q.id} className="p-4 rounded-2xl bg-[#F5F8FC] border border-slate-200/70 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs sm:text-sm font-semibold text-[#092C5C]">
                      {idx + 1}. {q.questionText}
                    </p>
                    <Badge variant="outline">{q.points} poin</Badge>
                  </div>

                  <div className="space-y-2">
                    {q.options.map((opt) => {
                      const chosen = answers[q.id] === opt;
                      const isCorrectOpt = itemResult?.correctAnswer === opt;
                      return (
                        <label
                          key={opt}
                          className={`flex items-center justify-between gap-2 p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                            result
                              ? isCorrectOpt
                                ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold"
                                : chosen && !itemResult?.isCorrect
                                ? "bg-rose-50 border-rose-300 text-rose-900"
                                : "bg-white border-slate-200 text-slate-600"
                              : chosen
                              ? "bg-[#DFF3FF] border-[#1D70B7] text-[#092C5C] font-semibold"
                              : "bg-white border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <input
                              type="radio"
                              name={q.id}
                              value={opt}
                              disabled={Boolean(result)}
                              checked={chosen}
                              onChange={() => setAnswers({ ...answers, [q.id]: opt })}
                              className="accent-[#092C5C]"
                            />
                            <span>{opt}</span>
                          </div>
                          {result && isCorrectOpt && (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                          )}
                          {result && chosen && !itemResult?.isCorrect && (
                            <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
                          )}
                        </label>
                      );
                    })}
                  </div>

                  {itemResult?.explanation && (
                    <p className="text-[11px] text-slate-600 pt-1">
                      💡 <strong>Pembahasan:</strong> {itemResult.explanation}
                    </p>
                  )}
                </div>
              );
            })}

            {!result ? (
              <Button type="submit" size="lg" disabled={!allAnswered || submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Memproses Nilai...
                  </>
                ) : (
                  "Kumpulkan Jawaban Quiz"
                )}
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={() => switchQuiz(selectedKey)}
              >
                Coba Lagi
              </Button>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
