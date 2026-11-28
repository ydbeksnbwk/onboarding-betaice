"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, Save, Loader2, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function AdminSettingsClient({
  initialLogoUrl,
  initialMission,
  initialAddress,
}: {
  initialLogoUrl: string;
  initialMission: string;
  initialAddress: string;
}) {
  const router = useRouter();
  const [logoUrl, setLogoUrl] = useState(initialLogoUrl);
  const [mission, setMission] = useState(initialMission);
  const [address, setAddress] = useState(initialAddress);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const supabase = createClient();
      const path = `branding/logo_${Date.now()}_${file.name.replace(/\s+/g, "_")}`;
      const { error } = await supabase.storage.from("platform-assets").upload(path, file);
      if (!error) {
        const { data } = supabase.storage.from("platform-assets").getPublicUrl(path);
        setLogoUrl(data.publicUrl);
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      const supabase = createClient();
      await Promise.all([
        supabase
          .from("platform_settings")
          .upsert(
            {
              key: "branding",
              value: {
                logoUrl,
                platformName: "BETA ICE ACADEMY",
                programName: "SALES DELIVERY ONBOARDING",
                tagline: "LEARN. UNDERSTAND. DELIVER.",
              },
              updated_at: new Date().toISOString(),
            },
            { onConflict: "key" }
          ),
        supabase
          .from("platform_settings")
          .upsert(
            {
              key: "company_profile",
              value: { mission, address },
              updated_at: new Date().toISOString(),
            },
            { onConflict: "key" }
          ),
      ]);
      setSaved(true);
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-[#092C5C]">Pengaturan Platform &amp; Logo</h1>
        <p className="text-xs text-slate-500 mt-1">
          Unggah logo resmi Beta Ice dan perbarui informasi perusahaan
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Logo Resmi Beta Ice</CardTitle>
          <CardDescription>
            Logo tampil pada halaman login, sidebar, dan dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-5 text-xs">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="p-3 rounded-2xl border border-slate-200 bg-white">
                <img src={logoUrl} alt="Logo Preview" className="h-14 w-auto object-contain" />
              </div>
              <div className="space-y-2 flex-1">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-[#F5F8FC] hover:bg-slate-100 cursor-pointer font-medium text-[#092C5C]">
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  Upload Logo Baru (Supabase Storage)
                  <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                </label>
                <input
                  type="text"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="Atau masukkan URL logo..."
                  className="w-full h-9 px-3 rounded-xl border border-slate-200"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-[#172B4D] mb-1">Alamat Depo Utama</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full h-9 px-3 rounded-xl border border-slate-200"
              />
            </div>

            <div>
              <label className="block font-medium text-[#172B4D] mb-1">Misi Operasional</label>
              <textarea
                rows={3}
                value={mission}
                onChange={(e) => setMission(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200"
              />
            </div>

            <div className="flex items-center gap-3">
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Simpan Pengaturan
              </Button>
              {saved && (
                <span className="text-emerald-600 font-semibold inline-flex items-center gap-1">
                  <CheckCircle2 className="h-4 w-4" /> Pengaturan disimpan!
                </span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
