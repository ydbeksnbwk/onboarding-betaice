"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Award, Loader2, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function AdminCertificatesClient({
  employees,
  certificates,
}: {
  employees: { id: string; full_name: string; employee_code: string; onboarding_status: string }[];
  certificates: {
    id: string;
    certificate_number: string;
    employee_name: string;
    branch_name: string;
    graduation_date: string;
    issued_by_name: string;
  }[];
}) {
  const router = useRouter();
  const [employeeId, setEmployeeId] = useState(employees[0]?.id || "");
  const [issuedByName, setIssuedByName] = useState("Manager Operasional Beta Ice");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleIssue(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setDone(false);
    try {
      const res = await fetch("/api/admin/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId, issuedByName }),
      });
      if (res.ok) {
        setDone(true);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-[#092C5C]">Kelulusan &amp; Sertifikat</h1>
        <p className="text-xs text-slate-500 mt-1">
          Setujui kelulusan karyawan dan terbitkan sertifikat resmi Beta Ice Academy
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-[#1D70B7]" /> Terbitkan Sertifikat Kelulusan
          </CardTitle>
          <CardDescription>
            Status onboarding karyawan otomatis menjadi Completed saat sertifikat diterbitkan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleIssue} className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <select
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className="h-9 px-3 rounded-xl border border-slate-200 bg-white"
            >
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.full_name} ({e.onboarding_status})
                </option>
              ))}
            </select>
            <input
              required
              value={issuedByName}
              onChange={(e) => setIssuedByName(e.target.value)}
              placeholder="Nama Penanggung Jawab"
              className="h-9 px-3 rounded-xl border border-slate-200"
            />
            <Button type="submit" disabled={loading || !employeeId}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Setujui & Terbitkan"}
            </Button>
          </form>
          {done && (
            <p className="text-xs text-emerald-600 font-semibold mt-3 inline-flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4" /> Sertifikat berhasil diterbitkan!
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sertifikat Terbit ({certificates.length})</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-left">
                <th className="py-2 pr-3">No. Sertifikat</th>
                <th className="py-2 pr-3">Nama Karyawan</th>
                <th className="py-2 pr-3">Cabang</th>
                <th className="py-2 pr-3">Tanggal Lulus</th>
                <th className="py-2">Penanggung Jawab</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {certificates.map((c) => (
                <tr key={c.id}>
                  <td className="py-2.5 pr-3">
                    <Badge variant="navy">{c.certificate_number}</Badge>
                  </td>
                  <td className="py-2.5 pr-3 font-semibold text-[#092C5C]">{c.employee_name}</td>
                  <td className="py-2.5 pr-3">{c.branch_name}</td>
                  <td className="py-2.5 pr-3">{c.graduation_date}</td>
                  <td className="py-2.5">{c.issued_by_name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
