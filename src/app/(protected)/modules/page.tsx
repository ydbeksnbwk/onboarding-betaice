import React from "react";
import Link from "next/link";
import { CheckCircle2, Clock, ArrowRight } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, readDemoDb } from "@/lib/demo-store";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function ModulesIndexPage() {
  const auth = await requireAuth();

  let modList: { id: string; module_number: number; slug: string; title: string; subtitle: string | null; description: string | null; estimated_minutes: number }[] = [];
  let completedIds = new Set<string>();

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    modList = db.modules;
    const nums = new Set(db.completedModules[auth.employee?.id || "emp-demo-1"] || []);
    completedIds = new Set(modList.filter((m) => nums.has(m.module_number)).map((m) => m.id));
  } else {
    const supabase = await createClient();
    const [{ data: modules }, { data: progress }] = await Promise.all([
      supabase
        .from("training_modules")
        .select("*")
        .eq("is_published", true)
        .order("sort_order", { ascending: true }),
      auth.employee
        ? supabase
            .from("lesson_progress")
            .select("module_id, is_completed")
            .eq("employee_id", auth.employee.id)
        : Promise.resolve({ data: [] }),
    ]);
    modList = modules || [];
    completedIds = new Set(
      (progress || []).filter((p) => p.is_completed).map((p) => p.module_id)
    );
  }
  const pct = modList.length > 0 ? Math.round((completedIds.size / modList.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#092C5C]">Onboarding Learning Path</h1>
          <p className="text-xs text-slate-500 mt-1">
            9 Modul wajib Sales Delivery Beta Ice Academy
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 px-4 py-2.5 flex items-center gap-3">
          <span className="text-xs font-medium text-slate-500">Total Progres:</span>
          <span className="text-sm font-bold text-[#092C5C]">{pct}%</span>
          <div className="w-24 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-[#1D70B7]" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {modList.map((mod) => {
          const done = completedIds.has(mod.id);
          return (
            <Card key={mod.id} className="hover:border-[#4DA9E8] transition-colors">
              <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div
                    className={`h-11 w-11 rounded-2xl flex items-center justify-center font-bold text-sm shrink-0 ${
                      done
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-[#DFF3FF] text-[#092C5C]"
                    }`}
                  >
                    {String(mod.module_number).padStart(2, "0")}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm sm:text-base font-bold text-[#092C5C]">
                        {mod.title}
                      </h3>
                      {done ? (
                        <Badge variant="success">
                          <CheckCircle2 className="h-3 w-3" /> Selesai
                        </Badge>
                      ) : (
                        <Badge variant="outline">
                          <Clock className="h-3 w-3" /> {mod.estimated_minutes} menit
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs font-medium text-[#1D70B7] mt-0.5">
                      {mod.subtitle}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">{mod.description}</p>
                  </div>
                </div>
                <Link
                  href={`/modules/${mod.slug}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#092C5C] hover:bg-[#1D70B7] text-white text-xs font-semibold px-4 py-2.5 transition-colors shrink-0"
                >
                  {done ? "Buka Kembali" : "Mulai Belajar"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
