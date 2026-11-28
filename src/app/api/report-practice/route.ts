import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAuthContext } from "@/lib/auth";
import { isSupabaseConfigured, readDemoDb, writeDemoDb } from "@/lib/demo-store";
import { calculateWorkbookReport } from "@/lib/report-formulas";

export async function POST(request: Request) {
  const auth = await getAuthContext();
  if (!auth || !auth.employee) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { practiceTitle, salesRows, stock, cash } = body;

  const calc = calculateWorkbookReport(salesRows || [], stock, cash);
  const isAccurate = calc.stockMatchesSalesQty && calc.cashReal >= 0;

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const entry = {
      id: `rp-${Date.now()}`,
      employee_id: auth.employee.id,
      practice_title: practiceTitle || "Latihan Laporan Workbook MASTER",
      calculated_omset: calc.salesTotalAmount,
      calculated_cash_real: calc.cashReal,
      is_accurate: isAccurate,
      submitted_at: new Date().toISOString(),
    };
    db.reportPractices.push(entry);
    writeDemoDb(db);
    return NextResponse.json({ data: entry, calculation: calc });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("report_practice")
    .insert({
      employee_id: auth.employee.id,
      practice_title: practiceTitle || "Latihan Laporan Workbook MASTER",
      sales_data: salesRows || [],
      stock_data: stock || {},
      cash_data: cash || {},
      calculated_omset: calc.salesTotalAmount,
      calculated_cash_real: calc.cashReal,
      is_accurate: isAccurate,
      feedback: isAccurate
        ? "Perhitungan stok dan kas sesuai dengan formula workbook MASTER."
        : "Terdapat selisih antara Omset Stok dan Total QTY Penjualan.",
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data, calculation: calc });
}
