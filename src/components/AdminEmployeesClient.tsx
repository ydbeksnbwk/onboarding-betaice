"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function AdminEmployeesClient({
  employees,
  branches,
}: {
  employees: {
    id: string;
    user_id: string;
    employee_code: string;
    full_name: string;
    phone: string | null;
    shift: string;
    join_date: string;
    onboarding_status: string;
    branch_name: string;
    is_active: boolean;
    email: string;
  }[];
  branches: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    email: "",
    password: "",
    fullName: "",
    employeeCode: "",
    phone: "",
    branchId: branches[0]?.id || "",
    shift: "Shift 1",
    joinDate: new Date().toISOString().slice(0, 10),
  });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/admin/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setMsg({ type: "err", text: json.error || "Gagal menambah karyawan." });
      } else {
        setMsg({ type: "ok", text: `Karyawan ${form.fullName} berhasil ditambahkan!` });
        setForm({ ...form, email: "", password: "", fullName: "", employeeCode: "", phone: "" });
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  async function toggleActive(userId: string, currentActive: boolean) {
    await fetch("/api/admin/employees", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, isActive: !currentActive }),
    });
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#092C5C]">Manajemen Karyawan</h1>
        <p className="text-xs text-slate-500 mt-1">
          Tambah akun Sales Delivery baru, atur cabang/shift, dan aktifkan/nonaktifkan akun
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-4 w-4 text-[#1D70B7]" /> Tambah Karyawan Baru
          </CardTitle>
          <CardDescription>Akun akan langsung terdaftar di Supabase Auth &amp; Database</CardDescription>
        </CardHeader>
        <CardContent>
          {msg && (
            <div
              className={`mb-4 p-3 rounded-xl text-xs flex items-center gap-2 ${
                msg.type === "ok"
                  ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                  : "bg-rose-50 border border-rose-200 text-rose-700"
              }`}
            >
              {msg.type === "ok" ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
              <span>{msg.text}</span>
            </div>
          )}

          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <input
              required
              placeholder="ID Karyawan (mis: SD-005)"
              value={form.employeeCode}
              onChange={(e) => setForm({ ...form, employeeCode: e.target.value })}
              className="h-9 px-3 rounded-xl border border-slate-200"
            />
            <input
              required
              placeholder="Nama Lengkap"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="h-9 px-3 rounded-xl border border-slate-200"
            />
            <input
              required
              type="email"
              placeholder="Email Login"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="h-9 px-3 rounded-xl border border-slate-200"
            />
            <input
              required
              type="password"
              placeholder="Password Awal (min 6 karakter)"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="h-9 px-3 rounded-xl border border-slate-200"
            />
            <input
              placeholder="No. Telepon / WA"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="h-9 px-3 rounded-xl border border-slate-200"
            />
            <select
              value={form.branchId}
              onChange={(e) => setForm({ ...form, branchId: e.target.value })}
              className="h-9 px-3 rounded-xl border border-slate-200 bg-white"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
            <select
              value={form.shift}
              onChange={(e) => setForm({ ...form, shift: e.target.value })}
              className="h-9 px-3 rounded-xl border border-slate-200 bg-white"
            >
              <option value="Shift 1">Shift 1 (07.00–15.30)</option>
              <option value="Shift 2">Shift 2 (13.30–22.00)</option>
            </select>
            <Button type="submit" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Simpan Karyawan"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Karyawan Sales Delivery ({employees.length})</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-left">
                <th className="py-2 pr-3">ID &amp; Nama</th>
                <th className="py-2 pr-3">Email</th>
                <th className="py-2 pr-3">Cabang &amp; Shift</th>
                <th className="py-2 pr-3">Onboarding</th>
                <th className="py-2 pr-3">Akun</th>
                <th className="py-2">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.map((emp) => (
                <tr key={emp.id}>
                  <td className="py-2.5 pr-3">
                    <p className="font-semibold text-[#092C5C]">{emp.full_name}</p>
                    <p className="text-[10px] text-slate-400">{emp.employee_code}</p>
                  </td>
                  <td className="py-2.5 pr-3 text-slate-600">{emp.email}</td>
                  <td className="py-2.5 pr-3">
                    {emp.branch_name} • <strong>{emp.shift}</strong>
                  </td>
                  <td className="py-2.5 pr-3">
                    <Badge variant={emp.onboarding_status === "Completed" ? "success" : "default"}>
                      {emp.onboarding_status}
                    </Badge>
                  </td>
                  <td className="py-2.5 pr-3">
                    <Badge variant={emp.is_active ? "success" : "danger"}>
                      {emp.is_active ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </td>
                  <td className="py-2.5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleActive(emp.user_id, emp.is_active)}
                    >
                      {emp.is_active ? "Nonaktifkan" : "Aktifkan"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
