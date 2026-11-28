"use client";

import React, { useState } from "react";
import {
  FileText,
  Clock,
  Fuel,
  Shield,
  Users,
  Sparkles,
  Download,
  AlertTriangle,
} from "lucide-react";
import { OFFICIAL_SOP } from "@/lib/beta-ice-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function SopViewerClient({
  activeSop,
}: {
  activeSop: {
    title: string;
    version: string;
    effectiveDate: string;
    isRamadhan: boolean;
    fileUrl: string;
  };
}) {
  const [tab, setTab] = useState<"shift1" | "shift2" | "fuel" | "pdf">("shift1");

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            {activeSop.isRamadhan && (
              <Badge variant="warning">SOP BULAN RAMADHAN</Badge>
            )}
            <Badge variant="navy">{activeSop.version}</Badge>
            <Badge variant="outline">Berlaku: {activeSop.effectiveDate}</Badge>
          </div>
          <h1 className="text-xl font-bold text-[#092C5C]">{activeSop.title}</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Sumber utama prosedur kerja Sales Delivery Beta Ice Tube (tidak mencampur prosedur Shift 1 &amp; Shift 2).
          </p>
        </div>

        <a href={activeSop.fileUrl} download target="_blank" rel="noreferrer">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4" /> Unduh PDF Resmi
          </Button>
        </a>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: "shift1", label: "Shift 1 (07.00–15.30 WIB)" },
          { key: "shift2", label: "Shift 2 (13.30–22.00 WIB)" },
          { key: "fuel", label: "Armada, Bensin & Penampilan" },
          { key: "pdf", label: "PDF Viewer Resmi" },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as typeof tab)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              tab === t.key
                ? "bg-[#092C5C] text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-[#DFF3FF]/50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Shift 1 */}
      {tab === "shift1" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#DFF3FF]/60 border border-[#4DA9E8]/40 p-4 flex items-center gap-3">
            <Clock className="h-5 w-5 text-[#092C5C]" />
            <div>
              <p className="text-sm font-bold text-[#092C5C]">{OFFICIAL_SOP.shift1.title}</p>
              <p className="text-xs text-[#1D70B7] font-medium">
                Jam Kerja: {OFFICIAL_SOP.shift1.hours} • Pengiriman terakhir maksimal 15.00 WIB
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {OFFICIAL_SOP.shift1.sections.map((sec) => (
              <Card key={sec.name}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">{sec.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1.5 text-xs text-[#172B4D]">
                    {sec.items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#1D70B7] mt-1.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Shift 2 */}
      {tab === "shift2" && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#DFF3FF]/60 border border-[#4DA9E8]/40 p-4 flex items-center gap-3">
            <Clock className="h-5 w-5 text-[#092C5C]" />
            <div>
              <p className="text-sm font-bold text-[#092C5C]">{OFFICIAL_SOP.shift2.title}</p>
              <p className="text-xs text-[#1D70B7] font-medium">
                Jam Kerja: {OFFICIAL_SOP.shift2.hours} • Pengiriman terakhir maksimal 21.00 WIB
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {OFFICIAL_SOP.shift2.sections.map((sec) => (
              <Card key={sec.name}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">{sec.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1.5 text-xs text-[#172B4D]">
                    {sec.items.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#1D70B7] mt-1.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Fuel, Appearance, Teamwork, Principles */}
      {tab === "fuel" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Fuel className="h-4 w-4 text-[#1D70B7]" /> Ketentuan Operasional Bensin
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div>
                <p className="font-semibold text-[#092C5C] mb-1">Ketentuan Umum:</p>
                <ul className="space-y-1 text-slate-600">
                  {OFFICIAL_SOP.fuelRules.ketentuan.map((i) => (
                    <li key={i}>• {i}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3">
                <p className="font-semibold text-amber-800 flex items-center gap-1.5 mb-1">
                  <AlertTriangle className="h-3.5 w-3.5" /> Kondisi Darurat:
                </p>
                <ul className="space-y-1 text-amber-800">
                  {OFFICIAL_SOP.fuelRules.darurat.map((i) => (
                    <li key={i}>• {i}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-semibold text-[#092C5C] mb-1">Nota &amp; Dokumentasi Wajib:</p>
                <ul className="space-y-1 text-slate-600">
                  {[...OFFICIAL_SOP.fuelRules.nota, ...OFFICIAL_SOP.fuelRules.laporan].map((i) => (
                    <li key={i}>• {i}</li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Shield className="h-4 w-4 text-[#1D70B7]" /> Standar Penampilan
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  {OFFICIAL_SOP.appearanceStandards.map((i) => (
                    <li key={i}>• {i}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#1D70B7]" /> Kerja Sama Tim
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  {OFFICIAL_SOP.teamwork.map((i) => (
                    <li key={i}>• {i}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#1D70B7]" /> Prinsip Kerja Sales Beta Ice
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {OFFICIAL_SOP.workPrinciples.map((i) => (
                    <div key={i} className="p-2 rounded-lg bg-[#F5F8FC] font-medium text-[#092C5C]">
                      ✓ {i}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* PDF Viewer */}
      {tab === "pdf" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#1D70B7]" /> Dokumen PDF Resmi SOP Sales Delivery
            </CardTitle>
            <CardDescription>
              Jika preview PDF tidak tampil di browser mobile, gunakan tombol Unduh PDF Resmi di atas.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <iframe
              src={activeSop.fileUrl}
              title="SOP Kerja Sales Delivery Beta Ice"
              className="w-full h-[700px] rounded-xl border border-slate-200"
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
