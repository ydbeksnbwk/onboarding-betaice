"use client";

import React from "react";
import jsPDF from "jspdf";
import { Award, Download, CheckCircle2, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateId } from "@/lib/utils";

export function CertificateClient({
  certificate,
  requirements,
}: {
  certificate: {
    certificate_number: string;
    employee_name: string;
    position: string;
    branch_name: string;
    graduation_date: string;
    issued_by_name: string;
    status: string;
  } | null;
  requirements: { label: string; met: boolean }[];
}) {
  function downloadPdf() {
    if (!certificate) return;
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    doc.setDrawColor(9, 44, 92);
    doc.setLineWidth(2);
    doc.rect(10, 10, 277, 190);
    doc.setLineWidth(0.5);
    doc.rect(14, 14, 269, 182);

    doc.setTextColor(29, 112, 183);
    doc.setFontSize(12);
    doc.text("BETA ICE ACADEMY • LEARN. UNDERSTAND. DELIVER.", 148.5, 36, { align: "center" });

    doc.setTextColor(9, 44, 92);
    doc.setFontSize(26);
    doc.text("SALES DELIVERY ONBOARDING CERTIFICATE", 148.5, 54, { align: "center" });

    doc.setTextColor(23, 43, 77);
    doc.setFontSize(12);
    doc.text("Diberikan kepada:", 148.5, 76, { align: "center" });

    doc.setTextColor(9, 44, 92);
    doc.setFontSize(24);
    doc.text(certificate.employee_name.toUpperCase(), 148.5, 92, { align: "center" });

    doc.setTextColor(23, 43, 77);
    doc.setFontSize(12);
    doc.text(
      `Jabatan: ${certificate.position} • Cabang: ${certificate.branch_name}`,
      148.5,
      106,
      { align: "center" }
    );
    doc.text(
      "Telah menyelesaikan seluruh modul pembelajaran, quiz, final assessment, simulasi kerja,",
      148.5,
      122,
      { align: "center" }
    );
    doc.text(
      "latihan laporan, serta lulus praktik lapangan sebagai Sales Delivery Beta Ice Tube.",
      148.5,
      129,
      { align: "center" }
    );

    doc.setFontSize(10);
    doc.text(`No. Sertifikat: ${certificate.certificate_number}`, 35, 165);
    doc.text(`Tanggal Kelulusan: ${formatDateId(certificate.graduation_date)}`, 35, 172);
    doc.text(`Penanggung Jawab: ${certificate.issued_by_name}`, 215, 172, { align: "center" });

    doc.save(`Sertifikat_${certificate.employee_name.replace(/\s+/g, "_")}.pdf`);
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-[#092C5C]">Sertifikat Kelulusan Onboarding</h1>
        <p className="text-xs text-slate-500 mt-1">
          BETA ICE ACADEMY — SALES DELIVERY ONBOARDING CERTIFICATE
        </p>
      </div>

      {/* Checklist Syarat Kelulusan */}
      <Card>
        <CardHeader>
          <CardTitle>Persyaratan Kelulusan</CardTitle>
          <CardDescription>
            Seluruh 6 persyaratan di bawah harus terpenuhi sebelum sertifikat diterbitkan
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {requirements.map((req) => (
            <div
              key={req.label}
              className={`p-3 rounded-xl border flex items-center gap-2.5 ${
                req.met
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : "bg-slate-50 border-slate-200 text-slate-600"
              }`}
            >
              {req.met ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              ) : (
                <Clock className="h-4 w-4 text-slate-400 shrink-0" />
              )}
              <span className="font-medium">{req.label}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      {certificate ? (
        <Card className="border-2 border-[#092C5C] bg-white overflow-hidden">
          <CardContent className="p-8 sm:p-10 text-center space-y-4">
            <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-[#DFF3FF] text-[#092C5C] mx-auto">
              <Award className="h-8 w-8" />
            </div>
            <p className="text-xs font-bold tracking-widest text-[#1D70B7] uppercase">
              BETA ICE ACADEMY • LEARN. UNDERSTAND. DELIVER.
            </p>
            <h2 className="text-2xl font-bold text-[#092C5C]">
              SALES DELIVERY ONBOARDING CERTIFICATE
            </h2>
            <p className="text-xs text-slate-500">Diberikan kepada:</p>
            <p className="text-2xl font-bold text-[#092C5C]">{certificate.employee_name}</p>
            <div className="flex justify-center gap-2">
              <Badge variant="ice">{certificate.position}</Badge>
              <Badge variant="navy">{certificate.branch_name}</Badge>
            </div>
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between text-xs text-slate-500 gap-2">
              <span>No: <strong>{certificate.certificate_number}</strong></span>
              <span>Tanggal Lulus: <strong>{formatDateId(certificate.graduation_date)}</strong></span>
              <span>Penanggung Jawab: <strong>{certificate.issued_by_name}</strong></span>
            </div>
            <div className="pt-4">
              <Button onClick={downloadPdf}>
                <Download className="h-4 w-4" /> Download Sertifikat PDF
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-6 text-center text-xs text-slate-500">
            Sertifikat belum diterbitkan. Setelah seluruh syarat terpenuhi, Admin/HR akan menyetujui kelulusan Anda.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
