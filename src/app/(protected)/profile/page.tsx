import React from "react";
import { requireAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProfileForm } from "@/components/ProfileForm";
import { formatDateId } from "@/lib/utils";

export default async function ProfilePage() {
  const auth = await requireAuth();
  const emp = auth.employee;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-[#092C5C]">Profil Karyawan</h1>
        <p className="text-xs text-slate-500 mt-1">
          Informasi identitas kepegawaian dan penempatan operasional Beta Ice Tube
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Data Profil Resmi</CardTitle>
          <CardDescription>
            Data kepegawaian dikelola oleh Admin / HR. Anda dapat memperbarui nomor telepon.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-3.5 rounded-xl bg-[#F5F8FC] border border-slate-200/70">
              <p className="text-[11px] text-slate-500">ID Karyawan</p>
              <p className="font-semibold text-[#092C5C] mt-0.5">
                {emp?.employeeCode || "-"}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F5F8FC] border border-slate-200/70">
              <p className="text-[11px] text-slate-500">Nama Lengkap</p>
              <p className="font-semibold text-[#092C5C] mt-0.5">
                {emp?.fullName || auth.user.email}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F5F8FC] border border-slate-200/70">
              <p className="text-[11px] text-slate-500">Jabatan</p>
              <p className="font-semibold text-[#092C5C] mt-0.5">
                {emp?.position || "Sales Delivery"}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F5F8FC] border border-slate-200/70">
              <p className="text-[11px] text-slate-500">Cabang / Depo</p>
              <p className="font-semibold text-[#092C5C] mt-0.5">
                {emp?.branchName || "Beta Ice Tube (Cabang UNNES)"}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F5F8FC] border border-slate-200/70">
              <p className="text-[11px] text-slate-500">Tanggal Mulai Bekerja</p>
              <p className="font-semibold text-[#092C5C] mt-0.5">
                {formatDateId(emp?.joinDate)}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F5F8FC] border border-slate-200/70">
              <p className="text-[11px] text-slate-500">Penempatan Shift</p>
              <p className="font-semibold text-[#092C5C] mt-0.5">
                {emp?.shift || "Shift 1"}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F5F8FC] border border-slate-200/70">
              <p className="text-[11px] text-slate-500">Status Karyawan</p>
              <div className="mt-1">
                <Badge variant="ice">{emp?.employmentStatus || "Onboarding"}</Badge>
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F5F8FC] border border-slate-200/70">
              <p className="text-[11px] text-slate-500">Status Onboarding</p>
              <div className="mt-1">
                <Badge variant={emp?.onboardingStatus === "Completed" ? "success" : "default"}>
                  {emp?.onboardingStatus || "In Progress"}
                </Badge>
              </div>
            </div>
          </div>

          {emp && (
            <div className="pt-4 border-t border-slate-100">
              <ProfileForm
                employeeId={emp.id}
                initialPhone={emp.phone || ""}
                initialAvatarUrl={emp.avatarUrl || ""}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
