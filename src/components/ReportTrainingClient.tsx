"use client";

import React, { useState, useMemo } from "react";
import {
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Trash2,
  Save,
  RotateCcw,
  Loader2,
} from "lucide-react";
import {
  WORKBOOK_SAMPLE_DATA,
  calculateWorkbookReport,
  calculateSalesRowTotal,
  formatRupiah,
  type SalesRow,
  type StockInput,
  type CashInput,
} from "@/lib/report-formulas";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function ReportTrainingClient() {
  const [salesRows, setSalesRows] = useState<SalesRow[]>(
    WORKBOOK_SAMPLE_DATA.salesRows.slice(0, 6)
  );
  const [stock, setStock] = useState<StockInput>(WORKBOOK_SAMPLE_DATA.stock);
  const [cash, setCash] = useState<CashInput>(WORKBOOK_SAMPLE_DATA.cash);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const calc = useMemo(
    () => calculateWorkbookReport(salesRows, stock, { ...cash, omsetDebet: 0 }),
    [salesRows, stock, cash]
  );

  function loadFullWorkbookSample() {
    setSalesRows(WORKBOOK_SAMPLE_DATA.salesRows);
    setStock(WORKBOOK_SAMPLE_DATA.stock);
    setCash(WORKBOOK_SAMPLE_DATA.cash);
    setSaveMessage(null);
  }

  async function handleSavePractice() {
    setSaving(true);
    setSaveMessage(null);
    try {
      const res = await fetch("/api/report-practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          practiceTitle: "Latihan Laporan Harian (Terpisah dari Produksi)",
          salesRows,
          stock,
          cash: { ...cash, omsetDebet: calc.salesTotalAmount },
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setSaveMessage(
          `Latihan tersimpan di database latihan (report_practice)! Status akurasi: ${
            json.calculation.stockMatchesSalesQty ? "Sesuai" : "Ada Selisih QTY"
          }`
        );
      } else {
        setSaveMessage(json.error || "Gagal menyimpan latihan.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Badge variant="ice" className="mb-1.5">
            TRAINING MODE — DATA TERPISAH DARI PRODUKSI
          </Badge>
          <h1 className="text-2xl font-bold text-[#092C5C]">
            Module 07 — Daily Report Training
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Pemetaan sel &amp; simulasi workbook{" "}
            <code className="font-mono">AKHMAD DANIL 27 NOVEMBER 2026 SAMPANGAN SORE.xlsx</code> (Sheet: MASTER)
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={loadFullWorkbookSample}>
            <RotateCcw className="h-4 w-4" /> Muat Data Penuh Workbook (80 QTY / Rp735.000)
          </Button>
          <Button size="sm" onClick={handleSavePractice} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Simpan Latihan
          </Button>
        </div>
      </div>

      {saveMessage && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{saveMessage}</span>
        </div>
      )}

      {/* Workbook Cell Mapping & Admin Confirmation Flags */}
      <Card className="border-amber-200 bg-amber-50/40">
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2 text-amber-900">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            Pemetaan Formula Workbook &amp; Item Konfirmasi Admin
          </CardTitle>
          <CardDescription className="text-amber-800">
            Seluruh rumus di bawah ini diverifikasi langsung dari sheet MASTER workbook asli.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-xs text-amber-900">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
            <div className="p-3 rounded-xl bg-white border border-amber-200/80">
              <p className="font-bold text-[#092C5C]">A. Penjualan (Baris 9–71)</p>
              <p className="mt-1 font-mono text-[11px]">
                E10 = C10*D10<br />
                C71 = SUM(C10:C70)<br />
                E71 = SUM(E10:E70)
              </p>
            </div>
            <div className="p-3 rounded-xl bg-white border border-amber-200/80">
              <p className="font-bold text-[#092C5C]">B. Stok (Baris 73–86)</p>
              <p className="mt-1 font-mono text-[11px]">
                C76 = C77+C79+C80+C81+C82+C83+C84<br />
                Note A86: OMSET = STOK AWAL - STOK AKHIR - REPACK
              </p>
            </div>
            <div className="p-3 rounded-xl bg-white border border-amber-200/80">
              <p className="font-bold text-[#092C5C]">C. Kas (Baris 87–117)</p>
              <p className="mt-1 font-mono text-[11px]">
                C90 = E71 (Omset Debet)<br />
                C116 = SUM(C90:C115) - C92<br />
                D116 = SUM(D90:D115)<br />
                C117 (Cash Real) = C116 - D116
              </p>
            </div>
          </div>
          {calc.adminConfirmationFlags.map((flag) => (
            <p key={flag} className="flex items-start gap-2">
              <span className="font-bold">•</span>
              <span>{flag}</span>
            </p>
          ))}
        </CardContent>
      </Card>

      {/* Interactive Practice Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* A. Sales Table */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4 text-[#1D70B7]" /> A. Latihan Laporan Penjualan Harian
              </CardTitle>
              <CardDescription>Total per outlet = QTY × Harga</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                setSalesRows([
                  ...salesRows,
                  { rowNumber: salesRows.length + 1, outletName: "", qty: 1, price: 10000 },
                ])
              }
            >
              <Plus className="h-4 w-4" /> Tambah Baris
            </Button>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-left">
                  <th className="py-2 pr-2">No</th>
                  <th className="py-2 pr-2">Nama Outlet</th>
                  <th className="py-2 pr-2 w-24">QTY</th>
                  <th className="py-2 pr-2 w-32">Harga</th>
                  <th className="py-2 pr-2 w-32">Total</th>
                  <th className="py-2 w-10"></th>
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
                        className="w-full h-8 px-2.5 rounded-lg border border-slate-200"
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
                        className="w-full h-8 px-2.5 rounded-lg border border-slate-200"
                      />
                    </td>
                    <td className="py-2 pr-2 font-semibold text-[#092C5C]">
                      {formatRupiah(calculateSalesRowTotal(row.qty, row.price))}
                    </td>
                    <td className="py-2">
                      <button
                        onClick={() => setSalesRows(salesRows.filter((_, i) => i !== idx))}
                        className="p-1 text-rose-500 hover:bg-rose-50 rounded"
                        aria-label="Hapus baris"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-200 font-bold text-[#092C5C]">
                  <td colSpan={2} className="py-2.5">TOTAL</td>
                  <td className="py-2.5">{calc.salesTotalQty}</td>
                  <td></td>
                  <td className="py-2.5">{formatRupiah(calc.salesTotalAmount)}</td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </CardContent>
        </Card>

        {/* B. Stock Input */}
        <Card>
          <CardHeader>
            <CardTitle>B. Latihan Laporan Stok</CardTitle>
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
            <div className="rounded-xl bg-[#F5F8FC] p-3.5 border border-slate-200 space-y-1">
              <p>Total Stok Awal: <strong>{calc.totalStokAwal}</strong></p>
              <p>
                Omset Stok (Stok Awal - Stok Akhir - Repack):{" "}
                <strong>{calc.stockCalculatedOmsetQty}</strong>{" "}
                <Badge variant={calc.stockMatchesSalesQty ? "success" : "warning"}>
                  {calc.stockMatchesSalesQty ? "Cocok dengan QTY Penjualan" : "Belum Cocok"}
                </Badge>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* C. Cash Summary */}
        <Card>
          <CardHeader>
            <CardTitle>C. Latihan Laporan Kas (Debet &amp; Kredit)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Omset (Debet Otomatis)
                </label>
                <input
                  type="text"
                  readOnly
                  value={formatRupiah(calc.salesTotalAmount)}
                  className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Pengeluaran Bensin (Kredit)
                </label>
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
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Kelebihan/Miss (Debet)
                </label>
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
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Kelebihan/Miss (Kredit)
                </label>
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

            <div className="rounded-xl bg-[#092C5C] text-white p-4 space-y-1.5">
              <div className="flex justify-between">
                <span>Total Debet (Omset + Tagih BL + Kelebihan):</span>
                <strong>{formatRupiah(calc.totalDebet)}</strong>
              </div>
              <div className="flex justify-between">
                <span>Total Kredit (Belum Lunas + Bensin + Miss):</span>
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
    </div>
  );
}
