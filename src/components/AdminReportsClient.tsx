"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/report-formulas";

export function AdminReportsClient({
  reports,
}: {
  reports: {
    id: string;
    report_date: string;
    employee_name: string;
    branch_name: string;
    route_jalur: string;
    shift: string;
    armada: string;
    status: string;
    total_qty: number;
    total_sales: number;
    total_cash_real: number;
    revision_notes: string | null;
  }[];
}) {
  const router = useRouter();
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});

  async function updateStatus(
    reportId: string,
    status: "Approved" | "Revision Required"
  ) {
    await fetch("/api/admin/reports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        reportId,
        status,
        revisionNotes: notesMap[reportId] || "",
      }),
    });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#092C5C]">Monitoring Laporan Operasional</h1>
        <p className="text-xs text-slate-500 mt-1">
          Periksa laporan penjualan, stok, kas, dan berikan catatan revisi atau persetujuan
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Laporan Harian Masuk ({reports.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {reports.length === 0 ? (
            <p className="text-xs text-slate-500">Belum ada laporan harian yang dikirim.</p>
          ) : (
            reports.map((r) => (
              <div
                key={r.id}
                className="p-4 rounded-2xl border border-slate-200 bg-white space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#092C5C]">
                      {r.employee_name} — {r.report_date}
                    </p>
                    <p className="text-xs text-slate-500">
                      {r.branch_name} • Jalur {r.route_jalur} • {r.shift} • Armada {r.armada}
                    </p>
                  </div>
                  <Badge
                    variant={
                      r.status === "Approved"
                        ? "success"
                        : r.status === "Revision Required"
                        ? "danger"
                        : "default"
                    }
                  >
                    {r.status}
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs bg-[#F5F8FC] p-3 rounded-xl">
                  <div>
                    <span className="text-slate-500">Total QTY:</span>{" "}
                    <strong className="text-[#092C5C]">{r.total_qty}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Total Penjualan:</span>{" "}
                    <strong className="text-[#092C5C]">{formatRupiah(r.total_sales)}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Cash Real:</span>{" "}
                    <strong className="text-[#1D70B7]">{formatRupiah(r.total_cash_real)}</strong>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="Catatan revisi (jika ada)..."
                    value={notesMap[r.id] ?? r.revision_notes ?? ""}
                    onChange={(e) => setNotesMap({ ...notesMap, [r.id]: e.target.value })}
                    className="flex-1 h-9 px-3 rounded-xl border border-slate-200 text-xs"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateStatus(r.id, "Revision Required")}
                  >
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-600" /> Minta Revisi
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => updateStatus(r.id, "Approved")}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Setujui Laporan
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
