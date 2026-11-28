"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  Gamepad2,
  ClipboardCheck,
  FileSpreadsheet,
  Award,
  UserCircle,
  ShieldCheck,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  Building2,
  CheckSquare,
  GraduationCap,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { AuthContextData } from "@/lib/types";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  heading: string;
  items: NavItem[];
}

const EMPLOYEE_GROUPS: NavGroup[] = [
  {
    heading: "Pembelajaran",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Learning Path", href: "/modules", icon: BookOpen },
      { label: "SOP Shift 1 & 2", href: "/sop", icon: FileText },
      { label: "Work Simulation", href: "/simulations", icon: Gamepad2 },
      { label: "Quiz & Ujian", href: "/quizzes", icon: GraduationCap },
    ],
  },
  {
    heading: "Operasional & Evaluasi",
    items: [
      { label: "Latihan Laporan", href: "/report-training", icon: FileSpreadsheet },
      { label: "Laporan Harian", href: "/daily-report", icon: ClipboardCheck },
      { label: "Praktik Lapangan", href: "/practical", icon: CheckSquare },
    ],
  },
  {
    heading: "Akun",
    items: [
      { label: "Sertifikat", href: "/certificate", icon: Award },
      { label: "Profil Saya", href: "/profile", icon: UserCircle },
    ],
  },
];

const ADMIN_GROUPS: NavGroup[] = [
  {
    heading: "Monitoring",
    items: [
      { label: "Admin Dashboard", href: "/admin", icon: ShieldCheck },
      { label: "Laporan Harian", href: "/admin/reports", icon: FileSpreadsheet },
      { label: "Praktik Lapangan", href: "/admin/practical", icon: CheckSquare },
    ],
  },
  {
    heading: "Manajemen",
    items: [
      { label: "Karyawan", href: "/admin/employees", icon: Users },
      { label: "Cabang & Depo", href: "/admin/branches", icon: Building2 },
      { label: "Materi & SOP", href: "/admin/training", icon: BookOpen },
      { label: "Quiz & Ujian", href: "/admin/quizzes", icon: GraduationCap },
      { label: "Sertifikat", href: "/admin/certificates", icon: Award },
    ],
  },
  {
    heading: "Sistem",
    items: [
      { label: "Pengaturan & Logo", href: "/admin/settings", icon: Settings },
    ],
  },
];

export function AppShell({
  auth,
  children,
}: {
  auth: AuthContextData;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isAdmin = auth.user.role === "admin";
  const groups = isAdmin ? ADMIN_GROUPS : EMPLOYEE_GROUPS;

  const mobileQuickNav: NavItem[] = isAdmin
    ? [
        { label: "Admin", href: "/admin", icon: ShieldCheck },
        { label: "Karyawan", href: "/admin/employees", icon: Users },
        { label: "Laporan", href: "/admin/reports", icon: FileSpreadsheet },
        { label: "Praktik", href: "/admin/practical", icon: CheckSquare },
      ]
    : [
        { label: "Beranda", href: "/dashboard", icon: LayoutDashboard },
        { label: "Modul", href: "/modules", icon: BookOpen },
        { label: "SOP", href: "/sop", icon: FileText },
        { label: "Laporan", href: "/daily-report", icon: ClipboardCheck },
      ];

  async function handleLogout() {
    if (
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      const supabase = createClient();
      await supabase.auth.signOut();
    } else {
      await fetch("/api/demo-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: "logout" }),
      });
    }
    router.push("/login");
    router.refresh();
  }

  function isRouteActive(href: string) {
    if (href === "/dashboard" || href === "/admin") {
      return pathname === href;
    }
    return pathname.startsWith(href);
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200/80">
      {/* Brand */}
      <div className="h-14 flex items-center gap-2.5 px-4 border-b border-slate-100 shrink-0">
        <img
          src={auth.logoUrl || "/assets/images/beta-ice-logo.png"}
          alt="Beta Ice Academy"
          className="h-7 w-auto object-contain"
        />
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-tight text-[#092C5C] truncate">
            BETA ICE ACADEMY
          </p>
          <p className="text-[10px] font-medium text-slate-400 truncate">
            Sales Delivery LMS
          </p>
        </div>
      </div>

      {/* Grouped Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {groups.map((group) => (
          <div key={group.heading}>
            <p className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {group.heading}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isRouteActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] transition-colors",
                      active
                        ? "bg-[#DFF3FF]/70 text-[#092C5C] font-semibold"
                        : "text-slate-600 hover:bg-slate-50 hover:text-[#092C5C] font-medium"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        active ? "text-[#1D70B7]" : "text-slate-400"
                      )}
                    />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User Footer */}
      <div className="p-3 border-t border-slate-100 space-y-2 shrink-0">
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <div className="h-8 w-8 rounded-full bg-[#092C5C] text-white flex items-center justify-center text-xs font-semibold shrink-0">
            {(auth.employee?.fullName || auth.user.email).charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#172B4D] truncate">
              {auth.employee?.fullName || auth.user.email}
            </p>
            <p className="text-[10px] text-slate-400 truncate">
              {isAdmin ? "Admin / HR" : `${auth.employee?.shift || "Shift 1"}`}
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5 shrink-0" />
          <span>Keluar Akun</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F5F8FC]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] h-full z-10 shadow-xl">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-3.5 right-3 p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              aria-label="Tutup menu"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Utility Bar */}
        <header className="sticky top-0 z-30 h-14 flex items-center justify-between bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-slate-200 text-[#092C5C] hover:bg-slate-50"
              aria-label="Buka menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <img
              src={auth.logoUrl || "/assets/images/beta-ice-logo.png"}
              alt="Beta Ice"
              className="lg:hidden h-6 w-auto object-contain"
            />
            <span className="hidden sm:inline-block text-xs font-medium text-slate-500 truncate">
              {auth.employee?.branchName || "Beta Ice Tube (Cabang UNNES)"}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#F5F8FC] border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-[#092C5C]">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              {isAdmin ? "Admin / HR" : auth.employee?.shift || "Shift 1"}
            </span>
            <Link
              href={isAdmin ? "/admin/settings" : "/profile"}
              className="h-8 w-8 rounded-full bg-[#092C5C] text-white flex items-center justify-center text-xs font-semibold hover:bg-[#1D70B7] transition-colors"
              title="Profil"
            >
              {(auth.employee?.fullName || auth.user.email).charAt(0).toUpperCase()}
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-7 pb-24 lg:pb-10 max-w-6xl w-full mx-auto">
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200/90 px-2 py-1.5 grid grid-cols-5 gap-1 no-print">
          {mobileQuickNav.map((item) => {
            const Icon = item.icon;
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-medium transition-colors",
                  active ? "text-[#092C5C] font-semibold" : "text-slate-400"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 mb-0.5",
                    active ? "text-[#1D70B7]" : "text-slate-400"
                  )}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
          <button
            onClick={() => setMobileOpen(true)}
            className="flex flex-col items-center justify-center py-1 rounded-lg text-[10px] font-medium text-slate-400 cursor-pointer"
          >
            <Menu className="h-4 w-4 mb-0.5" />
            <span>Lainnya</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
