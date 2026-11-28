"use client";

import React, { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  Save,
  Send,
  FileSpreadsheet,
  FileText,
  Printer,
  Upload,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  calculateWorkbookReport,
  calculateSalesRowTotal,
  formatRupiah,
  type SalesRow,
  type StockInput,
  type CashInput,
} from "@/lib/report-formulas";
import { exportReportToExcel, exportReportToPdf } from "@/lib/export-report";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ReportHistoryItem {
  id: string;
  report_date: string;
  route_jalur: string;
  shift: string;
  armada: string;
  status: string;
  total_qty: number;
  total_sales: number;
  total_cash_real: number;
  revision_notes: string | null;
}

export function DailyReportClient({
  employeeName,
  branchName,
  defaultShift,
  history,
}: {
  employeeName: string;
  branchName: string;
  defaultShift: "Shift 1" | "Shift 2";
  history: ReportHistoryItem[];
}) {
  const router = useRouter();
  const [reportDate, setReportDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [routeJalur, setRouteJalur] = useState("ALL UNNES");
  const [shift, setShift] = useState<"Shift 1" | "Shift 2">(defaultShift);
  const [armada, setArmada] = useState("BEAT CORAK");

  const [salesRows, setSalesRows] = useState<SalesRow[]>([
    { rowNumber: 1, outletName: "", qty: 1, price: 10000, notes: "" },
  ]);

  const [stock, setStock] = useState<StockInput>({
    sisaStokSebelumnya: 0,
    sisaStokAkhir: 0,
    esBagus: 0,
    betaIceTube: 0,
    bintang: 0,
    ungaran: 0,
    eventQty: 0,
    operStok: 0,
    repack: 0,
  });

  const [cash, setCash] = useState<CashInput>({
    omsetDebet: 0,
    kelebihanMissDebet: 0,
    kelebihanMissKredit: 0,
    belumLunasItems: [],
    tagihBlItems: [],
    pengeluaranBensin: 21000,
  });

  const [attachments, setAttachments] = useState<
    { attachmentType: string; fileUrl: string; fileName: string }[]
  >([]);
  const [uploadingType, setUploadingType] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const calc = useMemo(
    () => calculateWorkbookReport(salesRows, stock, { ...cash, omsetDebet: 0 }),
    [salesRows, stock, cash]
  );

  async function handleFileUpload(
    attachmentType: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingType(attachmentType);
    try {
      const supabase = createClient();
      const filePath = `${Date.now()}_${attachmentType}_${file.name.replace(/\s+/g, "_")}`;
      const { error } = await supabase.storage
        .from("daily-report-attachments")
        .upload(filePath, file);

      if (error) {
        setMessage({
          type: "error",
          text: `Upload gagal (${error.message}). Pastikan bucket 'daily-report-attachments' tersedia di Supabase Storage.`,
        });
        return;
      }

      const { data: urlData } = supabase.storage
        .from("daily-report-attachments")
        .getPublicUrl(filePath);

      setAttachments((prev) => [
        ...prev,
        { attachmentType, fileUrl: urlData.publicUrl, fileName: file.name },
      ]);
    } finally {
      setUploadingType(null);
    }
  }

  async function handleSave(action: "Draft" | "Submitted") {
    setSubmitting(true);
    setMessage(null);
    try {
      const res = await fetch("/api/daily-reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportDate,
          routeJalur,
          shift,
          armada,
          action,
          salesRows: salesRows.filter((r) => r.outletName.trim() !== ""),
          stock,
          cash: { ...cash, omsetDebet: calc.salesTotalAmount },
          attachments,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage({ type: "error", text: json.error || "Gagal menyimpan laporan." });
      } else {
        setMessage({
          type: "success",
          text:
            action === "Submitted"
              ? "Laporan harian berhasil dikirim untuk pemeriksaan Admin!"
              : "Draft laporan berhasil disimpan.",
        });
        router.refresh();
      }
    } finally {
      setSubmitting(false);
    }
  }

  const exportPayload = {
    salesName: employeeName,
    reportDate,
    branchName,
    jalur: routeJalur,
    shift,
    armada,
    salesRows,
    stock,
    cash: { ...cash, omsetDebet: calc.salesTotalAmount },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div>
          <Badge variant="navy" className="mb-1.5">
            PRODUCTION OPERATIONAL REPORT
          </Badge>
          <h1 className="text-2xl font-bold text-[#092C5C]">Daily Operational Report</h1>
          <p className="text-xs text-slate-500 mt-1">
            Sistem pelaporan harian digital pengganti spreadsheet manual Beta Ice Tube
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportReportToExcel(exportPayload)}
          >
            <FileSpreadsheet className="h-4 w-4" /> Export Excel
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportReportToPdf(exportPayload)}
          >
            <FileText className="h-4 w-4" /> Export PDF
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print
          </Button>
        </div>
      </div>

      {message && (
        <div
          className={`rounded-xl p-3.5 text-xs flex items-center gap-2 ${
            message.type === "success"
              ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
              : "bg-rose-50 border border-rose-200 text-rose-700"
          }`}
        >
          {message.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{message.text}</span>
        </div>
      )}

      {/* A. Identitas Laporan */}
      <Card>
        <CardHeader>
          <CardTitle>A. Identitas Laporan</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block text-slate-500 mb-1">Nama Sales (Otomatis)</label>
            <input
              type="text"
              readOnly
              value={employeeName}
              className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-[#092C5C]"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">Cabang / Depo</label>
            <input
              type="text"
              readOnly
              value={branchName}
              className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-[#092C5C]"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">Tanggal</label>
            <input
              type="date"
              value={reportDate}
              onChange={(e) => setReportDate(e.target.value)}
              className="w-full h-9 px-3 rounded-xl border border-slate-200"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">Jalur</label>
            <input
              type="text"
              value={routeJalur}
              onChange={(e) => setRouteJalur(e.target.value)}
              placeholder="Contoh: ALL SAMPANGAN / SEKARAN"
              className="w-full h-9 px-3 rounded-xl border border-slate-200"
            />
          </div>
          <div>
            <label className="block text-slate-500 mb-1">Shift</label>
            <select
              value={shift}
              onChange={(e) => setShift(e.target.value as "Shift 1" | "Shift 2")}
              className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white"
            >
              <option value="Shift 1">Shift 1 (07.00–15.30)</option>
              <option value="Shift 2">Shift 2 (13.30–22.00)</option>
            </select>
          </div>
          <div>
            <label className="block text-slate-500 mb-1">Armada</label>
            <input
              type="text"
              value={armada}
              onChange={(e) => setArmada(e.target.value)}
              placeholder="Contoh: BEAT CORAK"
              className="w-full h-9 px-3 rounded-xl border border-slate-200"
            />
          </div>
        </CardContent>
      </Card>

      {/* B. Laporan Penjualan */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>B. Laporan Penjualan Harian</CardTitle>
            <CardDescription>Total per outlet = QTY × Harga</CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="no-print"
            onClick={() =>
              setSalesRows([
                ...salesRows,
                { rowNumber: salesRows.length + 1, outletName: "", qty: 1, price: 10000, notes: "" },
              ])
            }
          >
            <Plus className="h-4 w-4" /> Tambah Outlet
          </Button>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-left">
                <th className="py-2 pr-2">No</th>
                <th className="py-2 pr-2">Nama Outlet</th>
                <th className="py-2 pr-2 w-20">QTY</th>
                <th className="py-2 pr-2 w-28">Harga</th>
                <th className="py-2 pr-2 w-28">Total</th>
                <th className="py-2 pr-2">Keterangan</th>
                <th className="py-2 w-8 no-print"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {salesRows.map((row, idx) => (
                <tr key={idx}>
                  <td className="py-2 pr-2 text-slate-400">{idx + 1}</td>
                  <td className="py-2 pr-2">
                    <input
                      type="text"
                      value={row.outletName}
                      placeholder="Nama outlet..."
                      onChange={(e) => {
                        const next = [...salesRows];
                        next[idx] = { ...row, outletName: e.target.value };
                        setSalesRows(next);
                      }}
                      className="w-full h-8 px-2.5 rounded-lg border border-slate-200"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <input
                      type="number"
                      min={0}
                      value={row.qty}
                      onChange={(e) => {
                        const next = [...salesRows];
                        next[idx] = { ...row, qty: Number(e.target.value) };
                        setSalesRows(next);
                      }}
                      className="w-full h-8 px-2 rounded-lg border border-slate-200"
                    />
                  </td>
                  <td className="py-2 pr-2">
                    <input
                      type="number"
                      min={0}
                      step={500}
                      value={row.price}
                      onChange={(e) => {
                        const next = [...salesRows];
                        next[idx] = { ...row, price: Number(e.target.value) };
                        setSalesRows(next);
                      }}
                      className="w-full h-8 px-2 rounded-lg border border-slate-200"
                    />
                  </td>
                  <td className="py-2 pr-2 font-semibold text-[#092C5C]">
                    {formatRupiah(calculateSalesRowTotal(row.qty, row.price))}
                  </td>
                  <td className="py-2 pr-2">
                    <input
                      type="text"
                      value={row.notes || ""}
                      placeholder="Ket..."
                      onChange={(e) => {
                        const next = [...salesRows];
                        next[idx] = { ...row, notes: e.target.value };
                        setSalesRows(next);
                      }}
                      className="w-full h-8 px-2.5 rounded-lg border border-slate-200"
                    />
                  </td>
                  <td className="py-2 no-print">
                    <button
                      onClick={() => setSalesRows(salesRows.filter((_, i) => i !== idx))}
                      className="p-1 text-rose-500 hover:bg-rose-50 rounded"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 font-bold text-[#092C5C]">
                <td colSpan={2} className="py-2.5">TOTAL PENJUALAN</td>
                <td className="py-2.5">{calc.salesTotalQty}</td>
                <td></td>
                <td className="py-2.5">{formatRupiah(calc.salesTotalAmount)}</td>
                <td colSpan={2}></td>
              </tr>
            </tfoot>
          </table>
        </CardContent>
      </Card>

      {/* C. Laporan Stok & D. Laporan Kas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>C. Laporan Stok</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              {[
                { key: "sisaStokSebelumnya", label: "Sisa Stok Sebelumnya" },
                { key: "sisaStokAkhir", label: "Sisa Stok Akhir" },
                { key: "esBagus", label: "Es Bagus" },
                { key: "betaIceTube", label: "Beta Ice Tube" },
                { key: "bintang", label: "Bintang" },
                { key: "ungaran", label: "Ungaran" },
                { key: "eventQty", label: "Event" },
                { key: "operStok", label: "Oper Stok" },
                { key: "repack", label: "Repack" },
              ].map((f) => (
                <div key={f.key}>
                  <label className="block text-[11px] font-medium text-slate-600 mb-1">
                    {f.label}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={stock[f.key as keyof StockInput]}
                    onChange={(e) =>
                      setStock({ ...stock, [f.key]: Number(e.target.value) })
                    }
                    className="w-full h-9 px-3 rounded-xl border border-slate-200"
                  />
                </div>
              ))}
            </div>
            <div className="rounded-xl bg-[#F5F8FC] p-3 border border-slate-200 space-y-1">
              <p>Total Stok Awal: <strong>{calc.totalStokAwal}</strong></p>
              <p>
                Omset Stok: <strong>{calc.stockCalculatedOmsetQty}</strong>{" "}
                <Badge variant={calc.stockMatchesSalesQty ? "success" : "warning"}>
                  {calc.stockMatchesSalesQty ? "Sesuai Penjualan" : "Selisih QTY"}
                </Badge>
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>D. Laporan Kas (Debet &amp; Kredit)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Omset (Debet)</label>
                <input
                  type="text"
                  readOnly
                  value={formatRupiah(calc.salesTotalAmount)}
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Pengeluaran Bensin (Kredit)</label>
                <input
                  type="number"
                  min={0}
                  value={cash.pengeluaranBensin}
                  onChange={(e) =>
                    setCash({ ...cash, pengeluaranBensin: Number(e.target.value) })
                  }
                  className="w-full h-9 px-3 rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Kelebihan/Miss (Debet)</label>
                <input
                  type="number"
                  min={0}
                  value={cash.kelebihanMissDebet}
                  onChange={(e) =>
                    setCash({ ...cash, kelebihanMissDebet: Number(e.target.value) })
                  }
                  className="w-full h-9 px-3 rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-600 mb-1">Kelebihan/Miss (Kredit)</label>
                <input
                  type="number"
                  min={0}
                  value={cash.kelebihanMissKredit}
                  onChange={(e) =>
                    setCash({ ...cash, kelebihanMissKredit: Number(e.target.value) })
                  }
                  className="w-full h-9 px-3 rounded-xl border border-slate-200"
                />
              </div>
            </div>

            {/* Dynamic Belum Lunas */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#092C5C]">Customer Belum Lunas (Kredit)</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setCash({
                      ...cash,
                      belumLunasItems: [
                        ...cash.belumLunasItems,
                        { id: String(Date.now()), label: "", amount: 0 },
                      ],
                    })
                  }
                >
                  <Plus className="h-3.5 w-3.5" /> Tambah
                </Button>
              </div>
              {cash.belumLunasItems.map((item, idx) => (
                <div key={item.id} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Nama outlet..."
                    value={item.label}
                    onChange={(e) => {
                      const next = [...cash.belumLunasItems];
                      next[idx] = { ...item, label: e.target.value };
                      setCash({ ...cash, belumLunasItems: next });
                    }}
                    className="flex-1 h-8 px-2.5 rounded-lg border border-slate-200"
                  />
                  <input
                    type="number"
                    min={0}
                    value={item.amount}
                    onChange={(e) => {
                      const next = [...cash.belumLunasItems];
                      next[idx] = { ...item, amount: Number(e.target.value) };
                      setCash({ ...cash, belumLunasItems: next });
                    }}
                    className="w-28 h-8 px-2.5 rounded-lg border border-slate-200"
                  />
                  <button
                    onClick={() =>
                      setCash({
                        ...cash,
                        belumLunasItems: cash.belumLunasItems.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-1 text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Dynamic Tagih BL */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#092C5C]">Tagihan BL Masuk (Debet)</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setCash({
                      ...cash,
                      tagihBlItems: [
                        ...cash.tagihBlItems,
                        { id: String(Date.now()), label: "", amount: 0 },
                      ],
                    })
                  }
                >
                  <Plus className="h-3.5 w-3.5" /> Tambah
                </Button>
              </div>
              {cash.tagihBlItems.map((item, idx) => (
                <div key={item.id} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Nama outlet & tgl..."
                    value={item.label}
                    onChange={(e) => {
                      const next = [...cash.tagihBlItems];
                      next[idx] = { ...item, label: e.target.value };
                      setCash({ ...cash, tagihBlItems: next });
                    }}
                    className="flex-1 h-8 px-2.5 rounded-lg border border-slate-200"
                  />
                  <input
                    type="number"
                    min={0}
                    value={item.amount}
                    onChange={(e) => {
                      const next = [...cash.tagihBlItems];
                      next[idx] = { ...item, amount: Number(e.target.value) };
                      setCash({ ...cash, tagihBlItems: next });
                    }}
                    className="w-28 h-8 px-2.5 rounded-lg border border-slate-200"
                  />
                  <button
                    onClick={() =>
                      setCash({
                        ...cash,
                        tagihBlItems: cash.tagihBlItems.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-1 text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="rounded-xl bg-[#092C5C] text-white p-4 space-y-1">
              <div className="flex justify-between">
                <span>Total Debet:</span>
                <strong>{formatRupiah(calc.totalDebet)}</strong>
              </div>
              <div className="flex justify-between">
                <span>Total Kredit:</span>
                <strong>{formatRupiah(calc.totalKredit)}</strong>
              </div>
              <div className="flex justify-between pt-2 border-t border-white/20 text-sm">
                <span>CASH REAL:</span>
                <strong className="text-[#4DA9E8]">{formatRupiah(calc.cashReal)}</strong>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* E. Bukti Operasional */}
      <Card className="no-print">
        <CardHeader>
          <CardTitle>E. Upload Bukti Operasional</CardTitle>
          <CardDescription>
            Lampirkan foto nota bensin, bar bensin before-after, bongkaran, dan kondisi depo before-after.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {[
              { type: "nota_bensin", label: "Foto Nota Bensin" },
              { type: "bar_bensin_before", label: "Bar Bensin Sebelum" },
              { type: "bar_bensin_after", label: "Bar Bensin Sesudah" },
              { type: "bongkaran", label: "Dokumentasi Bongkaran" },
              { type: "depo_before", label: "Kondisi Depo Before" },
              { type: "depo_after", label: "Kondisi Depo After" },
            ].map((u) => (
              <label
                key={u.type}
                className="flex items-center justify-between gap-2 p-3 rounded-xl border border-dashed border-slate-300 bg-[#F5F8FC] hover:border-[#1D70B7] cursor-pointer"
              >
                <span className="font-medium text-[#092C5C]">{u.label}</span>
                {uploadingType === u.type ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[#1D70B7]" />
                ) : (
                  <Upload className="h-4 w-4 text-[#1D70B7]" />
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileUpload(u.type, e)}
                />
              </label>
            ))}
          </div>

          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {attachments.map((att, i) => (
                <Badge key={i} variant="success">
                  ✓ {att.attachmentType}: {att.fileName}
                </Badge>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <Button
              variant="outline"
              disabled={submitting}
              onClick={() => handleSave("Draft")}
            >
              <Save className="h-4 w-4" /> Simpan sebagai Draft
            </Button>
            <Button disabled={submitting} onClick={() => handleSave("Submitted")}>
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Submit Laporan ke Admin
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* F. Riwayat Laporan */}
      <Card>
        <CardHeader>
          <CardTitle>Riwayat Laporan Operasional Saya</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {history.length === 0 ? (
            <p className="text-xs text-slate-500">Belum ada laporan operasional yang dibuat.</p>
          ) : (
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-left">
                  <th className="py-2 pr-3">Tanggal</th>
                  <th className="py-2 pr-3">Jalur &amp; Shift</th>
                  <th className="py-2 pr-3">QTY</th>
                  <th className="py-2 pr-3">Total Penjualan</th>
                  <th className="py-2 pr-3">Cash Real</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Catatan Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((h) => (
                  <tr key={h.id}>
                    <td className="py-2.5 pr-3 font-medium">{h.report_date}</td>
                    <td className="py-2.5 pr-3">
                      {h.route_jalur} ({h.shift})
                    </td>
                    <td className="py-2.5 pr-3">{h.total_qty}</td>
                    <td className="py-2.5 pr-3 font-semibold">{formatRupiah(h.total_sales)}</td>
                    <td className="py-2.5 pr-3 font-semibold text-[#092C5C]">
                      {formatRupiah(h.total_cash_real)}
                    </td>
                    <td className="py-2.5 pr-3">
                      <Badge
                        variant={
                          h.status === "Approved"
                            ? "success"
                            : h.status === "Revision Required"
                            ? "danger"
                            : "default"
                        }
                      >
                        {h.status}
                      </Badge>
                    </td>
                    <td className="py-2.5 text-slate-500">{h.revision_notes || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
