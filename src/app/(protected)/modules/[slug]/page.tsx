import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Building2,
  Target,
  Users,
  CheckCircle2,
  MessageSquare,
  PackageCheck,
  FileText,
  FileSpreadsheet,
  Gamepad2,
  GraduationCap,
} from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, readDemoDb } from "@/lib/demo-store";
import {
  COMPANY_PROFILE,
  PRODUCT_CATALOG,
  JOB_DESCRIPTION_TASKS,
  OFFICIAL_SOP,
  CUSTOMER_SERVICE_SCENARIOS,
} from "@/lib/beta-ice-data";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ModuleCompleteButton } from "@/components/ModuleCompleteButton";
import { StockExercise } from "@/components/StockExercise";

export default async function ModuleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const auth = await requireAuth();

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const demoMod = db.modules.find((m) => m.slug === slug);
    if (!demoMod) notFound();
    const completedNums = db.completedModules[auth.employee?.id || "emp-demo-1"] || [];
    const isCompleted = completedNums.includes(demoMod.module_number);
    const customLessons = db.customLessons.filter((l) => l.module_id === demoMod.id);
    return renderModulePage({ mod: demoMod, isCompleted, customLessons });
  }

  const supabase = await createClient();

  const { data: mod } = await supabase
    .from("training_modules")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (!mod) {
    notFound();
  }

  const [{ data: progressRow }, { data: customLessons }] = await Promise.all([
    auth.employee
      ? supabase
          .from("lesson_progress")
          .select("is_completed")
          .eq("employee_id", auth.employee.id)
          .eq("module_id", mod.id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    supabase
      .from("lessons")
      .select("*")
      .eq("module_id", mod.id)
      .order("sort_order", { ascending: true }),
  ]);

  const isCompleted = Boolean(progressRow?.is_completed);
  return renderModulePage({ mod, isCompleted, customLessons: customLessons || [] });
}

function renderModulePage({
  mod,
  isCompleted,
  customLessons,
}: {
  mod: { module_number: number; title: string; subtitle: string | null; estimated_minutes: number };
  isCompleted: boolean;
  customLessons: { id: string; title: string; content_markdown: string | null }[];
}) {
  const num = mod.module_number as number;

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/modules"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D70B7] hover:underline mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Learning Path
          </Link>
          <div className="flex items-center gap-2.5">
            <Badge variant="navy">MODULE {String(num).padStart(2, "0")}</Badge>
            <Badge variant="ice">{mod.estimated_minutes} menit</Badge>
          </div>
          <h1 className="text-2xl font-bold text-[#092C5C] mt-2">{mod.title}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{mod.subtitle}</p>
        </div>

        <ModuleCompleteButton moduleNumber={num} initialCompleted={isCompleted} />
      </div>

      {/* MODULE 01: WELCOME TO BETA ICE TUBE */}
      {num === 1 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Profil Resmi Beta Ice Tube</CardTitle>
                <CardDescription>
                  Beroperasi sejak {COMPANY_PROFILE.operationalYear} • Jaringan {COMPANY_PROFILE.network.join(", ")}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-[#172B4D] leading-relaxed">
                <p>{COMPANY_PROFILE.overview}</p>
                <p>{COMPANY_PROFILE.unnesFocus}</p>
                <div className="rounded-2xl bg-[#DFF3FF]/60 border border-[#4DA9E8]/30 p-4">
                  <p className="text-xs font-bold text-[#092C5C] uppercase tracking-wider mb-1">
                    Misi Operasional
                  </p>
                  <p className="text-sm font-medium text-[#092C5C]">
                    &ldquo;{COMPANY_PROFILE.mission}&rdquo;
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="overflow-hidden">
              <img
                src="/assets/images/delivery-worker.png"
                alt="Sales Delivery Beta Ice"
                className="w-full h-48 object-cover"
              />
              <CardContent className="p-4 space-y-2 text-xs">
                <p className="font-bold text-[#092C5C] flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#1D70B7]" /> Alamat Depo UNNES
                </p>
                <p className="text-slate-600">{COMPANY_PROFILE.address}</p>
                <p className="font-semibold text-[#092C5C] pt-1">Wilayah Cakupan:</p>
                <div className="flex flex-wrap gap-1.5">
                  {COMPANY_PROFILE.coverage.map((c) => (
                    <Badge key={c} variant="outline">{c}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-[#1D70B7]" /> Target Pasar
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="grid grid-cols-2 gap-2 text-xs">
                  {COMPANY_PROFILE.targetMarket.map((t) => (
                    <li key={t} className="flex items-center gap-2 p-2 rounded-lg bg-[#F5F8FC]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#1D70B7] shrink-0" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#1D70B7]" /> Struktur Petugas Operasional
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {COMPANY_PROFILE.operationalStructure.map((s) => (
                  <div key={s.role} className="p-3 rounded-xl bg-[#F5F8FC] border border-slate-100">
                    <p className="text-xs font-bold text-[#092C5C]">{s.role}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{s.desc}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Tujuan Pembelajaran &amp; Quiz Modul 01</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <ul className="space-y-1 text-xs text-slate-600">
                {COMPANY_PROFILE.learningObjectives.map((obj) => (
                  <li key={obj} className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/quizzes?id=quiz-mod-1"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1D70B7] hover:bg-[#092C5C] text-white text-xs font-semibold px-4 py-2.5 shrink-0"
              >
                <GraduationCap className="h-4 w-4" /> Kerjakan Quiz Modul 01
              </Link>
            </CardContent>
          </Card>
        </div>
      )}

      {/* MODULE 02: PRODUCT KNOWLEDGE */}
      {num === 2 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PRODUCT_CATALOG.map((p) => (
            <Card key={p.id} className="overflow-hidden">
              <img src={p.image} alt={p.name} className="w-full h-48 object-cover" />
              <CardHeader>
                <CardTitle>{p.name}</CardTitle>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {p.variants.map((v) => (
                    <Badge key={v} variant="ice">{v}</Badge>
                  ))}
                </div>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <p className="text-slate-600 leading-relaxed">{p.description}</p>
                <div className="rounded-xl bg-[#F5F8FC] p-3 border border-slate-100">
                  <p className="font-semibold text-[#092C5C] mb-1.5 flex items-center gap-1.5">
                    <PackageCheck className="h-3.5 w-3.5 text-[#1D70B7]" /> Standar Kualitas:
                  </p>
                  <ul className="space-y-1 text-slate-600">
                    {p.qualityStandard.map((q) => (
                      <li key={q}>• {q}</li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* MODULE 03: JOB DESCRIPTION */}
      {num === 3 && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>12 Tugas Utama Sales Delivery</CardTitle>
              <CardDescription>
                Sales Delivery bertanggung jawab atas kesiapan armada, kualitas produk, ketepatan pengiriman, pelayanan customer, dan akurasi laporan.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {JOB_DESCRIPTION_TASKS.map((task, idx) => (
                  <div
                    key={task}
                    className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F5F8FC] border border-slate-200/70"
                  >
                    <span className="h-6 w-6 rounded-lg bg-[#092C5C] text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <p className="text-xs text-[#172B4D] leading-relaxed">{task}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Standar Penampilan &amp; Seragam Resmi</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col sm:flex-row items-center gap-6">
              <img
                src="/assets/images/seragam-beta-ice.png"
                alt="Seragam Beta Ice"
                className="w-40 h-40 object-contain rounded-2xl border border-slate-200 bg-white p-2"
              />
              <ul className="space-y-2 text-xs text-[#172B4D]">
                {OFFICIAL_SOP.appearanceStandards.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    <span className="font-medium">{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}

      {/* MODULE 04: OFFICIAL SOP */}
      {num === 4 && (
        <Card>
          <CardHeader>
            <CardTitle>{OFFICIAL_SOP.documentTitle}</CardTitle>
            <CardDescription>
              Dokumen SOP resmi untuk Shift 1 (07.00–15.30 WIB) dan Shift 2 (13.30–22.00 WIB) serta aturan bensin.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <p className="text-xs text-slate-600">
              Buka halaman SOP Resmi interaktif untuk membaca prosedur lengkap kedua shift dan melihat PDF asli.
            </p>
            <Link
              href="/sop"
              className="inline-flex items-center gap-2 rounded-xl bg-[#092C5C] hover:bg-[#1D70B7] text-white text-xs font-semibold px-4 py-2.5 shrink-0"
            >
              <FileText className="h-4 w-4" /> Buka SOP Viewer Lengkap
              <ArrowRight className="h-4 w-4" />
            </Link>
          </CardContent>
        </Card>
      )}

      {/* MODULE 05: CUSTOMER SERVICE */}
      {num === 5 && (
        <div className="space-y-4">
          {CUSTOMER_SERVICE_SCENARIOS.map((sc) => (
            <Card key={sc.id}>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-[#1D70B7]" /> {sc.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                  <p className="text-[10px] font-semibold text-slate-400 uppercase">Chat Customer:</p>
                  <p className="text-slate-700 mt-0.5">&ldquo;{sc.customerChat}&rdquo;</p>
                </div>
                <div className="rounded-xl bg-[#DFF3FF]/60 border border-[#4DA9E8]/30 p-3">
                  <p className="text-[10px] font-semibold text-[#1D70B7] uppercase">Contoh Balasan Profesional:</p>
                  <p className="text-[#092C5C] font-medium mt-0.5">&ldquo;{sc.recommendedReply}&rdquo;</p>
                </div>
                <p className="text-[11px] text-slate-500">
                  <strong>Tips:</strong> {sc.tips}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* MODULE 06: STOCK MANAGEMENT */}
      {num === 6 && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Rumus &amp; Prosedur Pengelolaan Stok</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-[#172B4D]">
              <div className="p-3.5 rounded-xl bg-[#F5F8FC] border border-slate-200 font-mono text-[11px]">
                <p>Total Stok Awal = Sisa Stok Sebelumnya + Es Bagus + Beta Ice Tube + Bintang + Ungaran + Event + Oper Stok</p>
                <p className="mt-1 font-bold text-[#092C5C]">OMSET (QTY) = Total Stok Awal - Sisa Stok Akhir - Repack</p>
              </div>
              <p className="text-slate-600">
                Pastikan es kempes segera direpack dan dicatat pada kolom REPACK, serta lakukan serah terima kondisi stok kepada shift berikutnya.
              </p>
            </CardContent>
          </Card>
          <StockExercise />
        </div>
      )}

      {/* MODULE 07: DAILY REPORT TRAINING */}
      {num === 7 && (
        <Card>
          <CardHeader>
            <CardTitle>Pelatihan Format Laporan Harian (Workbook MASTER)</CardTitle>
            <CardDescription>
              Referensi: AKHMAD DANIL 27 NOVEMBER 2026 SAMPANGAN SORE.xlsx
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-slate-600">
              Pelajari pemetaan sel, formula Penjualan, Stok, dan Kas (Debet/Kredit) serta kerjakan simulasi latihan laporan terpisah dari data produksi.
            </p>
            <Link
              href="/report-training"
              className="inline-flex items-center gap-2 rounded-xl bg-[#092C5C] hover:bg-[#1D70B7] text-white text-xs font-semibold px-4 py-2.5 shrink-0"
            >
              <FileSpreadsheet className="h-4 w-4" /> Buka Training Laporan
              <ArrowRight className="h-4 w-4" />
            </Link>
          </CardContent>
        </Card>
      )}

      {/* MODULE 08: WORK SIMULATION */}
      {num === 8 && (
        <Card>
          <CardHeader>
            <CardTitle>11 Simulasi Kerja Interaktif (Simulasi A – K)</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-slate-600">
              Uji pengambilan keputusan Anda dari persiapan pagi, cek stok, pengisian bensin, hingga penutupan shift.
            </p>
            <Link
              href="/simulations"
              className="inline-flex items-center gap-2 rounded-xl bg-[#092C5C] hover:bg-[#1D70B7] text-white text-xs font-semibold px-4 py-2.5 shrink-0"
            >
              <Gamepad2 className="h-4 w-4" /> Mulai Simulasi Kerja
              <ArrowRight className="h-4 w-4" />
            </Link>
          </CardContent>
        </Card>
      )}

      {/* MODULE 09: FINAL ASSESSMENT */}
      {num === 9 && (
        <Card>
          <CardHeader>
            <CardTitle>Ujian Akhir Kelulusan Onboarding</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs text-slate-600">
              Selesaikan ujian akhir yang mencakup seluruh materi onboarding untuk memenuhi syarat kelulusan.
            </p>
            <Link
              href="/quizzes?id=final-assessment"
              className="inline-flex items-center gap-2 rounded-xl bg-[#092C5C] hover:bg-[#1D70B7] text-white text-xs font-semibold px-4 py-2.5 shrink-0"
            >
              <GraduationCap className="h-4 w-4" /> Mulai Final Assessment
              <ArrowRight className="h-4 w-4" />
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Admin-added custom lessons if any */}
      {customLessons && customLessons.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Materi Tambahan dari Admin</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {customLessons.map((l) => (
              <div key={l.id} className="p-4 rounded-xl bg-[#F5F8FC] border border-slate-200/70">
                <p className="text-sm font-bold text-[#092C5C]">{l.title}</p>
                {l.content_markdown && (
                  <p className="text-xs text-slate-600 mt-1 whitespace-pre-line">{l.content_markdown}</p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
