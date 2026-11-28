"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, Loader2, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function AdminQuizzesClient({
  quizzes,
}: {
  quizzes: {
    id: string;
    title: string;
    is_final_assessment: boolean;
    passing_grade: number;
    duration_minutes: number;
    max_attempts: number;
  }[];
}) {
  const router = useRouter();
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [edits, setEdits] = useState<
    Record<string, { passing_grade: number; duration_minutes: number; max_attempts: number }>
  >({});

  async function saveQuiz(id: string) {
    const q = quizzes.find((x) => x.id === id);
    if (!q) return;
    const patch = edits[id] || {
      passing_grade: q.passing_grade,
      duration_minutes: q.duration_minutes,
      max_attempts: q.max_attempts,
    };
    setSavingId(id);
    setSavedId(null);
    try {
      const supabase = createClient();
      await supabase.from("quizzes").update(patch).eq("id", id);
      setSavedId(id);
      router.refresh();
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-[#092C5C]">Manajemen Quiz &amp; Final Assessment</h1>
        <p className="text-xs text-slate-500 mt-1">
          Atur passing grade, durasi pengerjaan, dan batas percobaan ujian
        </p>
      </div>

      {quizzes.length === 0 ? (
        <Card>
          <CardContent className="p-6 text-xs text-slate-500">
            Quiz akan otomatis terdaftar ke database saat pertama kali diakses atau dijalankan.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {quizzes.map((q) => {
            const cur = edits[q.id] || {
              passing_grade: q.passing_grade,
              duration_minutes: q.duration_minutes,
              max_attempts: q.max_attempts,
            };
            return (
              <Card key={q.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge variant={q.is_final_assessment ? "navy" : "ice"}>
                      {q.is_final_assessment ? "FINAL ASSESSMENT" : "MODULE QUIZ"}
                    </Badge>
                    {savedId === q.id && (
                      <span className="text-xs text-emerald-600 font-semibold inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Tersimpan
                      </span>
                    )}
                  </div>
                  <CardTitle className="text-base mt-1 flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-[#1D70B7]" /> {q.title}
                  </CardTitle>
                  <CardDescription>Pengaturan parameter kelulusan</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs items-end">
                  <div>
                    <label className="block text-slate-500 mb-1">Passing Grade (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={cur.passing_grade}
                      onChange={(e) =>
                        setEdits({
                          ...edits,
                          [q.id]: { ...cur, passing_grade: Number(e.target.value) },
                        })
                      }
                      className="w-full h-9 px-3 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Durasi (Menit)</label>
                    <input
                      type="number"
                      min={5}
                      value={cur.duration_minutes}
                      onChange={(e) =>
                        setEdits({
                          ...edits,
                          [q.id]: { ...cur, duration_minutes: Number(e.target.value) },
                        })
                      }
                      className="w-full h-9 px-3 rounded-xl border border-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">Maks. Percobaan</label>
                    <input
                      type="number"
                      min={1}
                      value={cur.max_attempts}
                      onChange={(e) =>
                        setEdits({
                          ...edits,
                          [q.id]: { ...cur, max_attempts: Number(e.target.value) },
                        })
                      }
                      className="w-full h-9 px-3 rounded-xl border border-slate-200"
                    />
                  </div>
                  <Button onClick={() => saveQuiz(q.id)} disabled={savingId === q.id}>
                    {savingId === q.id ? <Loader2 className="h-4 w-4 animate-spin" /> : "Simpan Pengaturan"}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
