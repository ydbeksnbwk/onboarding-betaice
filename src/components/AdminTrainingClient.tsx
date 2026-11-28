"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, FileText, Upload, Loader2, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function AdminTrainingClient({
  modules,
  sops,
}: {
  modules: { id: string; module_number: number; title: string; subtitle: string; is_required: boolean }[];
  sops: { id: string; title: string; version: string; effective_date: string; is_active: boolean; file_url: string }[];
}) {
  const router = useRouter();
  const [selectedModId, setSelectedModId] = useState(modules[0]?.id || "");
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonContent, setLessonContent] = useState("");
  const [sopTitle, setSopTitle] = useState("SOP KERJA SALES DELIVERY BETA ICE BULAN RAMADHAN");
  const [sopVersion, setSopVersion] = useState("v1.1");
  const [sopDate, setSopDate] = useState(new Date().toISOString().slice(0, 10));
  const [sopUrl, setSopUrl] = useState("/assets/docs/SOP_KERJA_SALES_DELIVERY_BETA_ICE.pdf");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function addLesson(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const supabase = createClient();
      const slug = lessonTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now();
      await supabase.from("lessons").insert({
        module_id: selectedModId,
        title: lessonTitle,
        slug,
        content_type: "text",
        content_markdown: lessonContent,
        sort_order: 10,
      });
      setLessonTitle("");
      setLessonContent("");
      setMsg("Materi tambahan berhasil disimpan!");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function addSopVersion(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const supabase = createClient();
      await supabase.from("sop_documents").update({ is_active: false, is_archived: true }).eq("is_active", true);
      await supabase.from("sop_documents").insert({
        title: sopTitle,
        shift_label: "Umum",
        version: sopVersion,
        effective_date: sopDate,
        is_ramadhan_sop: true,
        is_active: true,
        is_archived: false,
        file_url: sopUrl,
      });
      setMsg(`SOP versi ${sopVersion} diaktifkan dan versi lama diarsipkan!`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#092C5C]">Manajemen Materi &amp; SOP</h1>
        <p className="text-xs text-slate-500 mt-1">
          Perbarui materi pembelajaran dan kelola versi dokumen SOP resmi
        </p>
      </div>

      {msg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {msg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#1D70B7]" /> Tambah Materi ke Modul
            </CardTitle>
            <CardDescription>Tambahkan catatan atau pembaruan materi untuk karyawan</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={addLesson} className="space-y-3 text-xs">
              <select
                value={selectedModId}
                onChange={(e) => setSelectedModId(e.target.value)}
                className="w-full h-9 px-3 rounded-xl border border-slate-200 bg-white"
              >
                {modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    Modul {String(m.module_number).padStart(2, "0")} — {m.title}
                  </option>
                ))}
              </select>
              <input
                required
                placeholder="Judul Materi Tambahan"
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                className="w-full h-9 px-3 rounded-xl border border-slate-200"
              />
              <textarea
                required
                rows={4}
                placeholder="Isi materi..."
                value={lessonContent}
                onChange={(e) => setLessonContent(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200"
              />
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Simpan Materi"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#1D70B7]" /> Pembaruan Versi SOP
            </CardTitle>
            <CardDescription>Versi lama otomatis diarsipkan saat versi baru diterbitkan</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <form onSubmit={addSopVersion} className="space-y-3 text-xs">
              <input
                required
                value={sopTitle}
                onChange={(e) => setSopTitle(e.target.value)}
                placeholder="Judul SOP"
                className="w-full h-9 px-3 rounded-xl border border-slate-200"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  value={sopVersion}
                  onChange={(e) => setSopVersion(e.target.value)}
                  placeholder="Versi (mis: v1.1)"
                  className="h-9 px-3 rounded-xl border border-slate-200"
                />
                <input
                  type="date"
                  required
                  value={sopDate}
                  onChange={(e) => setSopDate(e.target.value)}
                  className="h-9 px-3 rounded-xl border border-slate-200"
                />
              </div>
              <input
                required
                value={sopUrl}
                onChange={(e) => setSopUrl(e.target.value)}
                placeholder="URL PDF SOP"
                className="w-full h-9 px-3 rounded-xl border border-slate-200"
              />
              <Button type="submit" disabled={saving}>
                <Upload className="h-4 w-4" /> Aktifkan Versi SOP Baru
              </Button>
            </form>

            <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
              {sops.map((s) => (
                <div key={s.id} className="flex items-center justify-between p-2.5 rounded-xl bg-[#F5F8FC]">
                  <div>
                    <p className="font-semibold text-[#092C5C]">{s.title}</p>
                    <p className="text-[10px] text-slate-500">{s.version} • Berlaku {s.effective_date}</p>
                  </div>
                  <Badge variant={s.is_active ? "success" : "outline"}>
                    {s.is_active ? "Aktif" : "Arsip"}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
