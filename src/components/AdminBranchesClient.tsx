"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Plus, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function AdminBranchesClient({
  branches,
}: {
  branches: {
    id: string;
    code: string;
    name: string;
    address: string;
    coverage_area: string;
    operational_year: number;
    is_active: boolean;
  }[];
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    code: "",
    name: "",
    address: "",
    coverage_area: "",
    operational_year: 2022,
  });
  const [saving, setSaving] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = createClient();
      await supabase.from("branches").insert({ ...form, is_active: true });
      setForm({ code: "", name: "", address: "", coverage_area: "", operational_year: 2022 });
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#092C5C]">Manajemen Cabang &amp; Depo</h1>
        <p className="text-xs text-slate-500 mt-1">
          Kelola jaringan operasional Beta Ice Tube (UNNES, Sampangan, Cepu, dan cabang baru)
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-[#1D70B7]" /> Tambah Cabang / Depo Baru
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <input
              required
              placeholder="Kode Cabang (mis: TEMBALANG)"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              className="h-9 px-3 rounded-xl border border-slate-200"
            />
            <input
              required
              placeholder="Nama Cabang"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="h-9 px-3 rounded-xl border border-slate-200"
            />
            <input
              required
              placeholder="Wilayah Cakupan"
              value={form.coverage_area}
              onChange={(e) => setForm({ ...form, coverage_area: e.target.value })}
              className="h-9 px-3 rounded-xl border border-slate-200"
            />
            <input
              required
              placeholder="Alamat Lengkap Depo"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="h-9 px-3 rounded-xl border border-slate-200 sm:col-span-2"
            />
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Simpan Cabang"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {branches.map((b) => (
          <Card key={b.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <Badge variant="navy">{b.code}</Badge>
                <Badge variant={b.is_active ? "success" : "outline"}>
                  {b.is_active ? "Aktif" : "Nonaktif"}
                </Badge>
              </div>
              <CardTitle className="text-sm mt-2 flex items-center gap-2">
                <Building2 className="h-4 w-4 text-[#1D70B7]" /> {b.name}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-slate-600 space-y-1.5">
              <p><strong>Alamat:</strong> {b.address}</p>
              <p><strong>Cakupan:</strong> {b.coverage_area}</p>
              <p><strong>Operasional sejak:</strong> {b.operational_year}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
