"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Gamepad2, CheckCircle2, XCircle, Loader2, ArrowRight } from "lucide-react";
import { WORK_SIMULATIONS } from "@/lib/beta-ice-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function SimulationsClient({
  completedCodes,
}: {
  completedCodes: Record<string, number>;
}) {
  const router = useRouter();
  const [activeCode, setActiveCode] = useState(WORK_SIMULATIONS[0].code);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [scoreResult, setScoreResult] = useState<number | null>(null);

  const activeSim = WORK_SIMULATIONS.find((s) => s.code === activeCode) || WORK_SIMULATIONS[0];

  function selectSim(code: string) {
    setActiveCode(code);
    setAnswers({});
    setSubmitted(false);
    setScoreResult(null);
  }

  async function handleSubmit() {
    setSaving(true);
    try {
      const res = await fetch("/api/simulations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: activeSim.code,
          selectedActions: answers,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setScoreResult(json.score);
        setSubmitted(true);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  const allAnswered = activeSim.steps.every((st) => Boolean(answers[st.id]));

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="ice" className="mb-1.5">
          MODULE 08 • DATA LATIHAN TERPISAH
        </Badge>
        <h1 className="text-2xl font-bold text-[#092C5C]">
          Work Simulation (Simulasi A – K)
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Pilih simulasi di sebelah kiri, pelajari skenario, dan tentukan tindakan yang tepat sesuai SOP Beta Ice.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Simulation List */}
        <div className="space-y-2">
          {WORK_SIMULATIONS.map((sim) => {
            const prevScore = completedCodes[sim.code];
            const isActive = sim.code === activeCode;
            return (
              <button
                key={sim.code}
                onClick={() => selectSim(sim.code)}
                className={`w-full text-left rounded-2xl p-3.5 border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                  isActive
                    ? "bg-[#092C5C] text-white border-[#092C5C]"
                    : "bg-white text-[#172B4D] border-slate-200 hover:border-[#4DA9E8]"
                }`}
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">{sim.title}</p>
                </div>
                {prevScore !== undefined && (
                  <Badge variant={prevScore >= 80 ? "success" : "warning"}>
                    {prevScore}
                  </Badge>
                )}
              </button>
            );
          })}
        </div>

        {/* Active Simulation Workspace */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Badge variant="navy">{activeSim.code}</Badge>
              {scoreResult !== null && (
                <Badge variant={scoreResult >= 80 ? "success" : "warning"}>
                  Nilai: {scoreResult} / {activeSim.maxScore}
                </Badge>
              )}
            </div>
            <CardTitle className="text-lg mt-2 flex items-center gap-2">
              <Gamepad2 className="h-5 w-5 text-[#1D70B7]" /> {activeSim.title}
            </CardTitle>
            <CardDescription>{activeSim.instruction}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="rounded-2xl bg-[#DFF3FF]/60 border border-[#4DA9E8]/30 p-4 text-xs text-[#092C5C] leading-relaxed">
              <p className="font-bold uppercase tracking-wider text-[10px] text-[#1D70B7] mb-1">
                Skenario Lapangan
              </p>
              {activeSim.scenario}
            </div>

            {activeSim.steps.map((step, sIdx) => (
              <div key={step.id} className="space-y-2.5">
                <p className="text-xs font-bold text-[#092C5C]">
                  Langkah {sIdx + 1}: {step.prompt}
                </p>
                <div className="space-y-2">
                  {step.options.map((opt) => {
                    const selected = answers[step.id] === opt.id;
                    return (
                      <div key={opt.id}>
                        <button
                          type="button"
                          disabled={submitted}
                          onClick={() => setAnswers({ ...answers, [step.id]: opt.id })}
                          className={`w-full text-left p-3.5 rounded-xl border text-xs transition-all cursor-pointer flex items-center justify-between gap-2 ${
                            submitted
                              ? opt.isCorrect
                                ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                                : selected
                                ? "bg-rose-50 border-rose-300 text-rose-900"
                                : "bg-white border-slate-200 text-slate-500"
                              : selected
                              ? "bg-[#DFF3FF] border-[#1D70B7] text-[#092C5C] font-semibold"
                              : "bg-white border-slate-200 hover:bg-[#F5F8FC]"
                          }`}
                        >
                          <span>{opt.label}</span>
                          {submitted && opt.isCorrect && (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                          )}
                          {submitted && selected && !opt.isCorrect && (
                            <XCircle className="h-4 w-4 text-rose-600 shrink-0" />
                          )}
                        </button>
                        {submitted && (selected || opt.isCorrect) && (
                          <p className="text-[11px] text-slate-600 mt-1 ml-2">
                            💡 {opt.feedback}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              {!submitted ? (
                <Button
                  onClick={handleSubmit}
                  disabled={!allAnswered || saving}
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  Kirim Jawaban Simulasi
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  onClick={() => {
                    const idx = WORK_SIMULATIONS.findIndex((s) => s.code === activeCode);
                    const next = WORK_SIMULATIONS[(idx + 1) % WORK_SIMULATIONS.length];
                    selectSim(next.code);
                  }}
                >
                  Lanjut Simulasi Berikutnya <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
