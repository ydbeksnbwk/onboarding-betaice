import React from "react";
import { CheckSquare, UserCheck, Calendar } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, readDemoDb } from "@/lib/demo-store";
import { PRACTICAL_CHECKLIST_CRITERIA } from "@/lib/beta-ice-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDateId } from "@/lib/utils";

export default async function PracticalAssessmentPage() {
  const auth = await requireAuth();

  let assessment: {
    evaluator_name?: string;
    assessment_date?: string;
    overall_status?: string;
    total_score?: number;
    max_score?: number;
    trainer_notes?: string | null;
    practical_assessment_items?: {
      item_number: number;
      criterion: string;
      status: string;
      score: number;
      max_score: number;
      notes: string | null;
    }[];
  } | null = null;

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const found = db.practicalAssessments.find(
      (p) => p.employee_id === (auth.employee?.id || "emp-demo-1")
    );
    if (found) {
      assessment = { ...found, practical_assessment_items: found.items };
    }
  } else {
    const supabase = await createClient();
    const { data } = auth.employee
      ? await supabase
          .from("practical_assessments")
          .select("*, practical_assessment_items(*)")
          .eq("employee_id", auth.employee.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle()
      : { data: null };
    assessment = data;
  }

  const items =
    (assessment?.practical_assessment_items as
      | {
          item_number: number;
          criterion: string;
          status: string;
          score: number;
          max_score: number;
          notes: string | null;
        }[]
      | undefined) || [];

  const displayItems =
    items.length > 0
      ? items.sort((a, b) => a.item_number - b.item_number)
      : PRACTICAL_CHECKLIST_CRITERIA.map((c, idx) => ({
          item_number: idx + 1,
          criterion: c,
          status: "Not Assessed",
          score: 0,
          max_score: 10,
          notes: null,
        }));

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-[#092C5C]">Field Practical Assessment</h1>
        <p className="text-xs text-slate-500 mt-1">
          Penilaian praktik lapangan bersama trainer / senior Sales Delivery Beta Ice
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <CheckSquare className="h-5 w-5 text-[#1D70B7]" /> Ringkasan Evaluasi Lapangan
            </CardTitle>
            <CardDescription className="mt-1 flex flex-wrap gap-4">
              <span className="inline-flex items-center gap-1">
                <UserCheck className="h-3.5 w-3.5" /> Penilai: {assessment?.evaluator_name || "Belum ditentukan"}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> Tanggal: {formatDateId(assessment?.assessment_date)}
              </span>
            </CardDescription>
          </div>
          <div className="text-right">
            <Badge
              variant={
                assessment?.overall_status === "Passed"
                  ? "success"
                  : assessment?.overall_status === "Needs Improvement"
                  ? "danger"
                  : "outline"
              }
            >
              {assessment?.overall_status || "Not Assessed"}
            </Badge>
            <p className="text-xs font-bold text-[#092C5C] mt-1">
              Total Skor: {assessment?.total_score ?? 0} / {assessment?.max_score ?? 140}
            </p>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          {assessment?.trainer_notes && (
            <div className="rounded-xl bg-[#DFF3FF]/60 border border-[#4DA9E8]/30 p-3.5 text-xs text-[#092C5C]">
              <strong>Catatan Trainer:</strong> {assessment.trainer_notes}
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-left">
                  <th className="py-2.5 pr-3">No</th>
                  <th className="py-2.5 pr-3">Aspek Penilaian</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 pr-3">Skor</th>
                  <th className="py-2.5">Catatan Trainer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayItems.map((it) => (
                  <tr key={it.item_number}>
                    <td className="py-2.5 pr-3 font-semibold text-slate-500">{it.item_number}</td>
                    <td className="py-2.5 pr-3 font-medium text-[#092C5C]">{it.criterion}</td>
                    <td className="py-2.5 pr-3">
                      <Badge
                        variant={
                          it.status === "Passed"
                            ? "success"
                            : it.status === "Needs Improvement"
                            ? "danger"
                            : "outline"
                        }
                      >
                        {it.status}
                      </Badge>
                    </td>
                    <td className="py-2.5 pr-3 font-semibold">
                      {it.score}/{it.max_score}
                    </td>
                    <td className="py-2.5 text-slate-500">{it.notes || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
