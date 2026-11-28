import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { getAuthContext } from "@/lib/auth";
import { isSupabaseConfigured, readDemoDb, writeDemoDb } from "@/lib/demo-store";

export async function POST(request: Request) {
  const auth = await getAuthContext();
  if (!auth || auth.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { email, password, fullName, employeeCode, phone, branchId, shift, joinDate } = body;

  if (!email || !password || !fullName || !employeeCode) {
    return NextResponse.json(
      { error: "Email, password, nama lengkap, dan ID karyawan wajib diisi." },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const branch = db.branches.find((b) => b.id === branchId) || db.branches[0];
    const newEmp = {
      id: `emp-${Date.now()}`,
      user_id: `user-${Date.now()}`,
      employee_code: employeeCode,
      full_name: fullName,
      email,
      phone: phone || null,
      position: "Sales Delivery",
      branch_id: branch?.id || "branch-unnes",
      branch_name: branch?.name || "Beta Ice Tube (Cabang UNNES)",
      join_date: joinDate || new Date().toISOString().slice(0, 10),
      shift: (shift || "Shift 1") as "Shift 1" | "Shift 2",
      employment_status: "Onboarding",
      onboarding_status: "Not Started" as const,
      is_active: true,
    };
    db.employees.unshift(newEmp);
    writeDemoDb(db);
    return NextResponse.json({ employee: newEmp });
  }

  const admin = createAdminClient();
  const { data: createdAuth, error: authErr } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (authErr || !createdAuth.user) {
    return NextResponse.json({ error: authErr?.message || "Gagal membuat akun auth" }, { status: 400 });
  }

  await admin.from("users").insert({
    id: createdAuth.user.id,
    email,
    role: "employee",
    is_active: true,
  });

  const { data: emp, error: empErr } = await admin
    .from("employees")
    .insert({
      user_id: createdAuth.user.id,
      employee_code: employeeCode,
      full_name: fullName,
      phone: phone || null,
      position: "Sales Delivery",
      branch_id: branchId || null,
      shift: shift || "Shift 1",
      join_date: joinDate || new Date().toISOString().slice(0, 10),
      employment_status: "Onboarding",
      onboarding_status: "Not Started",
    })
    .select()
    .single();

  if (empErr) {
    return NextResponse.json({ error: empErr.message }, { status: 500 });
  }

  await admin.from("audit_logs").insert({
    user_id: auth.user.id,
    actor_name: auth.employee?.fullName || auth.user.email,
    action: "CREATE_EMPLOYEE",
    entity_type: "employee",
    entity_id: emp.id,
    details: { fullName, employeeCode, shift },
  });

  return NextResponse.json({ employee: emp });
}

export async function PATCH(request: Request) {
  const auth = await getAuthContext();
  if (!auth || auth.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { employeeId, userId, isActive, shift, branchId, onboardingStatus } = body;

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    db.employees = db.employees.map((e) => {
      if (e.user_id === userId || e.id === employeeId) {
        return {
          ...e,
          is_active: typeof isActive === "boolean" ? isActive : e.is_active,
          shift: shift || e.shift,
          branch_id: branchId || e.branch_id,
          onboarding_status: onboardingStatus || e.onboarding_status,
        };
      }
      return e;
    });
    writeDemoDb(db);
    return NextResponse.json({ ok: true });
  }

  const admin = createAdminClient();
  if (typeof isActive === "boolean" && userId) {
    await admin.from("users").update({ is_active: isActive }).eq("id", userId);
  }

  if (employeeId) {
    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (shift) updates.shift = shift;
    if (branchId) updates.branch_id = branchId;
    if (onboardingStatus) updates.onboarding_status = onboardingStatus;
    await admin.from("employees").update(updates).eq("id", employeeId);
  }

  return NextResponse.json({ ok: true });
}
