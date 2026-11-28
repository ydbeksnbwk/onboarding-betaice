import React from "react";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, readDemoDb } from "@/lib/demo-store";
import { SimulationsClient } from "@/components/SimulationsClient";

export default async function SimulationsPage() {
  const auth = await requireAuth();

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const completedCodes = db.simulationScores[auth.employee?.id || "emp-demo-1"] || {};
    return <SimulationsClient completedCodes={completedCodes} />;
  }

  const supabase = await createClient();

  const completedCodes: Record<string, number> = {};
  if (auth.employee) {
    const { data: results } = await supabase
      .from("simulation_results")
      .select("score, simulations(code)")
      .eq("employee_id", auth.employee.id);

    for (const r of results || []) {
      const code = (r.simulations as unknown as { code?: string } | null)?.code;
      if (code) {
        completedCodes[code] = Math.max(completedCodes[code] ?? 0, r.score);
      }
    }
  }

  return <SimulationsClient completedCodes={completedCodes} />;
}
