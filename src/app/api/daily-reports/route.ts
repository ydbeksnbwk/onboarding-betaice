import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAuthContext } from "@/lib/auth";
import { isSupabaseConfigured, readDemoDb, writeDemoDb } from "@/lib/demo-store";
import {
  calculateWorkbookReport,
  calculateSalesRowTotal,
  type SalesRow,
  type StockInput,
  type CashInput,
} from "@/lib/report-formulas";

export async function GET() {
  const auth = await getAuthContext();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createClient();
  let query = supabase
    .from("daily_reports")
    .select(
      `
      *,
      employees(full_name, employee_code),
      branches(name),
      daily_report_sales(*),
      daily_report_stock(*),
      daily_report_cash(*),
      report_attachments(*)
    `
    )
    .order("report_date", { ascending: false });

  if (auth.user.role !== "admin" && auth.employee) {
    query = query.eq("employee_id", auth.employee.id);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ reports: data });
}

export async function POST(request: Request) {
  const auth = await getAuthContext();
  if (!auth || !auth.employee) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const {
    reportId,
    reportDate,
    routeJalur,
    shift,
    armada,
    action, // 'Draft' | 'Submitted'
    salesRows,
    stock,
    cash,
    attachments,
  } = body as {
    reportId?: string;
    reportDate: string;
    routeJalur: string;
    shift: "Shift 1" | "Shift 2" | "PAGI" | "SORE";
    armada: string;
    action: "Draft" | "Submitted";
    salesRows: SalesRow[];
    stock: StockInput;
    cash: CashInput;
    attachments?: { attachmentType: string; fileUrl: string; fileName: string }[];
  };

  if (!reportDate || !routeJalur || !shift || !armada) {
    return NextResponse.json(
      { error: "Identitas laporan (Tanggal, Jalur, Shift, Armada) wajib diisi." },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    const calc = calculateWorkbookReport(salesRows || [], stock, cash);
    const status = action === "Submitted" ? "Submitted" : "Draft";
    const db = readDemoDb();
    const id = `rep-${Date.now()}`;
    db.dailyReports.unshift({
      id,
      employee_id: auth.employee.id,
      employee_name: auth.employee.fullName,
      branch_name: auth.employee.branchName,
      report_date: reportDate,
      route_jalur: routeJalur,
      shift,
      armada,
      status,
      total_qty: calc.salesTotalQty,
      total_sales: calc.salesTotalAmount,
      total_cash_real: calc.cashReal,
      revision_notes: null,
    });
    writeDemoDb(db);
    return NextResponse.json({ id, status, calculation: calc });
  }

  const supabase = await createClient();

  // Prevent editing an Approved report
  if (reportId) {
    const { data: existing } = await supabase
      .from("daily_reports")
      .select("id, employee_id, status")
      .eq("id", reportId)
      .single();

    if (!existing || existing.employee_id !== auth.employee.id) {
      return NextResponse.json({ error: "Laporan tidak ditemukan" }, { status: 404 });
    }
    if (existing.status === "Approved") {
      return NextResponse.json(
        { error: "Laporan yang sudah disetujui tidak dapat diubah tanpa prosedur revisi Admin." },
        { status: 403 }
      );
    }
  }

  const calc = calculateWorkbookReport(salesRows || [], stock, cash);
  const status = action === "Submitted" ? "Submitted" : "Draft";
  const now = new Date().toISOString();

  let savedReportId = reportId;

  if (savedReportId) {
    const { error: upErr } = await supabase
      .from("daily_reports")
      .update({
        report_date: reportDate,
        route_jalur: routeJalur,
        shift,
        armada,
        status,
        total_qty: calc.salesTotalQty,
        total_sales: calc.salesTotalAmount,
        total_cash_real: calc.cashReal,
        submitted_at: status === "Submitted" ? now : null,
        updated_at: now,
      })
      .eq("id", savedReportId);

    if (upErr) return NextResponse.json({ error: upErr.message }, { status: 500 });

    await supabase.from("daily_report_sales").delete().eq("report_id", savedReportId);
  } else {
    const { data: inserted, error: insErr } = await supabase
      .from("daily_reports")
      .insert({
        employee_id: auth.employee.id,
        branch_id: auth.employee.branchId,
        report_date: reportDate,
        route_jalur: routeJalur,
        shift,
        armada,
        status,
        total_qty: calc.salesTotalQty,
        total_sales: calc.salesTotalAmount,
        total_cash_real: calc.cashReal,
        submitted_at: status === "Submitted" ? now : null,
      })
      .select("id")
      .single();

    if (insErr || !inserted) {
      return NextResponse.json({ error: insErr?.message || "Gagal membuat laporan" }, { status: 500 });
    }
    savedReportId = inserted.id;
  }

  // Insert sales rows
  if (salesRows && salesRows.length > 0) {
    await supabase.from("daily_report_sales").insert(
      salesRows.map((r, idx) => ({
        report_id: savedReportId,
        row_number: idx + 1,
        outlet_name: r.outletName,
        qty: Number(r.qty) || 0,
        price: Number(r.price) || 0,
        total: calculateSalesRowTotal(r.qty, r.price),
        notes: r.notes || null,
      }))
    );
  }

  // Upsert stock
  await supabase.from("daily_report_stock").upsert(
    {
      report_id: savedReportId,
      total_stok_awal: calc.totalStokAwal,
      sisa_stok_sebelumnya: Number(stock.sisaStokSebelumnya) || 0,
      sisa_stok_akhir: Number(stock.sisaStokAkhir) || 0,
      es_bagus: Number(stock.esBagus) || 0,
      beta_ice_tube: Number(stock.betaIceTube) || 0,
      bintang: Number(stock.bintang) || 0,
      ungaran: Number(stock.ungaran) || 0,
      event_qty: Number(stock.eventQty) || 0,
      oper_stok: Number(stock.operStok) || 0,
      repack: Number(stock.repack) || 0,
      calculated_omset_qty: calc.stockCalculatedOmsetQty,
    },
    { onConflict: "report_id" }
  );

  // Upsert cash
  await supabase.from("daily_report_cash").upsert(
    {
      report_id: savedReportId,
      omset_debet: calc.salesTotalAmount,
      kelebihan_miss_debet: Number(cash.kelebihanMissDebet) || 0,
      kelebihan_miss_kredit: Number(cash.kelebihanMissKredit) || 0,
      belum_lunas_items: cash.belumLunasItems || [],
      tagih_bl_items: cash.tagihBlItems || [],
      pengeluaran_bensin: Number(cash.pengeluaranBensin) || 0,
      total_debet: calc.totalDebet,
      total_kredit: calc.totalKredit,
      cash_real: calc.cashReal,
    },
    { onConflict: "report_id" }
  );

  // Insert attachments if provided
  if (attachments && attachments.length > 0) {
    await supabase.from("report_attachments").insert(
      attachments.map((att) => ({
        report_id: savedReportId,
        attachment_type: att.attachmentType,
        file_url: att.fileUrl,
        file_name: att.fileName,
        uploaded_by: auth.user.id,
      }))
    );
  }

  await supabase.from("audit_logs").insert({
    user_id: auth.user.id,
    actor_name: auth.employee.fullName,
    action: status === "Submitted" ? "SUBMIT_DAILY_REPORT" : "SAVE_DAILY_REPORT_DRAFT",
    entity_type: "daily_report",
    entity_id: savedReportId,
    details: { reportDate, totalSales: calc.salesTotalAmount, cashReal: calc.cashReal },
  });

  return NextResponse.json({ id: savedReportId, status, calculation: calc });
}
