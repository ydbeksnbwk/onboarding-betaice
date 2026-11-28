"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckSquare, Loader2, CheckCircle2 } from "lucide-react";
import { PRACTICAL_CHECKLIST_CRITERIA } from "@/lib/beta-ice-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function AdminPracticalClient({
  employees,
}: {
  employees: { id: string; full_name: string; employee_code: string }[];
}) {
  const router = useRouter();
  const [employeeId, setEmployeeId] = useState(employees[0]?.id || "");
  const [evaluatorName, setEvaluatorName] = useState("Senior Trainer Beta Ice");
  const [overallStatus, setOverallStatus] = useState<"Passed" | "In Progress" | "Needs Improvement">("Passed");
  const [trainerNotes, setTrainerNotes] = useState("");
  const [scores, setScores] = useState<number[]>(
    PRACTICAL_CHECKLIST_CRITERIA.map(() => 8)
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const totalScore = scores.reduce((s, n) => s + n, 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch("/api/admin/practical", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId,
          evaluatorName,
          overallStatus,
          trainerNotes,
          scores,
        }),
      });
      if (res.ok) {
        setSaved(true);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-[#092C5C]">Evaluasi Praktik Lapangan</h1>
        <p className="text-xs text-slate-500 mt-1">
          Isi checklist 14 aspek penilaian praktik lapangan bersama trainer
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckSquare className="h-5 w-5 text-[#1D70B7]" /> Form Penilaian Lapangan
          </CardTitle>
          <CardDescription>
            Skor maksimal 140 (10 per item). Total saat ini: <strong>{totalScore} / 140</strong>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-500 mb-1">Pilih Karyawan</label>
                <select
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white"
                >
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.full_name} ({e.employee_code})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Nama Penilai / Trainer</label>
                <input
                  required
                  value={evaluatorName}
                  onChange={(e) => setEvaluatorName(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-slate-500 mb-1">Keputusan Status</label>
                <select
                  value={overallStatus}
                  onChange={(e) => setOverallStatus(e.target.value as typeof overallStatus)}
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white"
                >
                  <option value="Passed">Passed (Lulus)</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Needs Improvement">Needs Improvement</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PRACTICAL_CHECKLIST_CRITERIA.map((c, idx) => (
                <div
                  key={c}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F5F8FC] border border-slate-200/70"
                >
                  <span className="font-medium text-[#092C5C]">
                    {idx + 1}. {c}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={scores[idx]}
                    onChange={(e) => {
                      const next = [...scores];
                      next[idx] = Math.min(10, Math.max(0, Number(e.target.value)));
                      setScores(next);
                    }}
                    className="w-16 h-8 px-2 rounded-lg border border-slate-200 bg-white text-center font-semibold"
                  />
                </div>
              ))}
            </div>

            <div>
              <label className="block text-slate-500 mb-1">Catatan Trainer</label>
              <textarea
                rows={3}
                value={trainerNotes}
                onChange={(e) => setTrainerNotes(e.target.value)}
                placeholder="Tambahkan catatan evaluasi lapangan..."
                className="w-full p-3 rounded-xl border border-slate-200"
              />
            </div>

            <div className="flex items-center gap-3">
              <Button type="submit" disabled={saving || !employeeId}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Simpan & Setujui Penilaian"}
              </Button>
              {saved && (
                <span className="text-emerald-600 font-semibold inline-flex items-center gap-1">
                  <CheckCircle2 className="h-4 w-4" /> Penilaian tersimpan!
                </span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
