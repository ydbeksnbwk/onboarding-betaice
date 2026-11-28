"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Lock,
  Mail,
  AlertCircle,
  Loader2,
  ArrowRight,
  CheckCircle2,
  Truck,
  ShieldCheck,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSupabaseConfigured =
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  async function loginDemo(role: "employee" | "admin") {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/demo-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (res.ok) {
        router.push(role === "admin" ? "/admin" : "/dashboard");
        router.refresh();
      } else {
        setError("Gagal masuk mode demo.");
        setLoading(false);
      }
    } catch {
      setError("Terjadi kesalahan saat masuk mode demo.");
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!isSupabaseConfigured) {
      const normalizedEmail = email.trim().toLowerCase();
      await loginDemo(normalizedEmail.includes("admin") ? "admin" : "employee");
      return;
    }

    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError || !data.user) {
        setError(authError?.message || "Email atau kata sandi tidak valid.");
        setLoading(false);
        return;
      }

      const { data: userRow } = await supabase
        .from("users")
        .select("role, is_active")
        .eq("id", data.user.id)
        .single();

      if (userRow && !userRow.is_active) {
        await supabase.auth.signOut();
        setError("Akun Anda dinonaktifkan. Hubungi Admin / HR Beta Ice.");
        setLoading(false);
        return;
      }

      router.push(userRow?.role === "admin" ? "/admin" : "/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan saat masuk.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F8FC] flex flex-col lg:grid lg:grid-cols-12">
      {/* Left Editorial Hero Panel (Desktop) */}
      <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative bg-[#092C5C] text-white overflow-hidden flex-col justify-between p-12">
        <img
          src="/assets/images/delivery-hero.png"
          alt="Beta Ice Delivery"
          className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-[#092C5C]/80" />

        <div className="relative z-10 flex items-center justify-between">
          <div className="inline-flex items-center gap-3 bg-white rounded-xl px-3.5 py-2 shadow-sm">
            <img
              src="/assets/images/beta-ice-logo.png"
              alt="Beta Ice Logo"
              className="h-8 w-auto object-contain"
            />
          </div>
          <span className="text-[11px] font-medium tracking-widest text-[#DFF3FF]/80 uppercase">
            Internal LMS • Beta Ice Tube
          </span>
        </div>

        <div className="relative z-10 max-w-lg space-y-6 my-auto">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-[#DFF3FF]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#4DA9E8]" />
            Sales Delivery Onboarding Program
          </div>
          <h1 className="text-4xl xl:text-5xl font-bold tracking-tight leading-[1.12]">
            Learn. Understand.{" "}
            <span className="text-[#4DA9E8]">Deliver.</span>
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Sistem standar pembelajaran, pelatihan SOP Shift 1 &amp; Shift 2,
            simulasi kerja, evaluasi lapangan, dan pelaporan operasional harian
            untuk tim Sales Delivery Beta Ice Tube.
          </p>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/15">
            <div>
              <p className="text-xl font-bold text-white tabular-nums">9 Modul</p>
              <p className="text-[11px] text-slate-300 mt-0.5">Kurikulum Terstruktur</p>
            </div>
            <div>
              <p className="text-xl font-bold text-white tabular-nums">11 Kasus</p>
              <p className="text-[11px] text-slate-300 mt-0.5">Simulasi Kerja A–K</p>
            </div>
            <div>
              <p className="text-xl font-bold text-white tabular-nums">3 Cabang</p>
              <p className="text-[11px] text-slate-300 mt-0.5">UNNES • Sampangan • Cepu</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400">
          <span>Depo UNNES • Jl. Kolonel HR Hadijanto No. 19, Sekaran</span>
          <span>Est. 2022</span>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex-1 lg:col-span-6 xl:col-span-5 flex flex-col justify-center px-5 py-10 sm:px-10 lg:px-14 bg-white">
        <div className="w-full max-w-sm mx-auto space-y-7">
          {/* Mobile Brand Header */}
          <div className="lg:hidden flex items-center justify-between pb-4 border-b border-slate-100">
            <img
              src="/assets/images/beta-ice-logo.png"
              alt="Beta Ice"
              className="h-8 w-auto object-contain"
            />
            <span className="text-[11px] font-semibold text-[#1D70B7] tracking-wider uppercase">
              Beta Ice Academy
            </span>
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight text-[#092C5C]">
              Masuk ke Akun
            </h2>
            <p className="text-xs text-slate-500 mt-1.5">
              {isSupabaseConfigured
                ? "Gunakan email dan kata sandi resmi Beta Ice Tube."
                : "Pilih peran demo untuk langsung mencoba seluruh fitur platform."}
            </p>
          </div>

          {/* Clean Demo Quick-Access Bar */}
          {!isSupabaseConfigured && (
            <div className="space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Akses Instan (Mode Demo)
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => loginDemo("employee")}
                  className="group flex flex-col items-start p-3.5 rounded-xl border border-slate-200 bg-[#F5F8FC] hover:border-[#1D70B7] hover:bg-[#DFF3FF]/40 transition-all text-left cursor-pointer"
                >
                  <div className="flex items-center justify-between w-full mb-1.5">
                    <Truck className="h-4 w-4 text-[#1D70B7]" />
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#092C5C] transition-colors" />
                  </div>
                  <span className="text-xs font-semibold text-[#092C5C]">Sales Delivery</span>
                  <span className="text-[10px] text-slate-500">Akhmad Danil</span>
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => loginDemo("admin")}
                  className="group flex flex-col items-start p-3.5 rounded-xl border border-slate-200 bg-[#F5F8FC] hover:border-[#1D70B7] hover:bg-[#DFF3FF]/40 transition-all text-left cursor-pointer"
                >
                  <div className="flex items-center justify-between w-full mb-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#092C5C]" />
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#092C5C] transition-colors" />
                  </div>
                  <span className="text-xs font-semibold text-[#092C5C]">Admin / HR</span>
                  <span className="text-[10px] text-slate-500">Panel Manajemen</span>
                </button>
              </div>
              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-[10px] uppercase tracking-wider">
                  <span className="bg-white px-2.5 text-slate-400">atau masuk manual</span>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#172B4D] mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@betaice.id"
                  className="w-full h-10 pl-10 pr-3.5 rounded-xl border border-slate-200 text-sm text-[#172B4D] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4DA9E8]/40 focus:border-[#1D70B7] transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-[#172B4D]">
                  Kata Sandi
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-[#1D70B7] hover:text-[#092C5C]"
                >
                  Lupa sandi?
                </Link>
              </div>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-10 pl-10 pr-3.5 rounded-xl border border-slate-200 text-sm text-[#172B4D] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4DA9E8]/40 focus:border-[#1D70B7] transition-all"
                />
              </div>
            </div>

            <Button type="submit" className="w-full h-10" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                <>
                  Masuk
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              Role-Based Access Control
            </span>
            <span>BETA ICE ACADEMY</span>
          </div>
        </div>
      </div>
    </div>
  );
}
