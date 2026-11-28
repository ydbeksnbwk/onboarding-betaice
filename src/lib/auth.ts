import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, readDemoDb } from "@/lib/demo-store";
import type { AuthContextData, UserRole } from "@/lib/types";

export async function getAuthContext(): Promise<AuthContextData | null> {
  if (!isSupabaseConfigured()) {
    const cookieStore = await cookies();
    const demoRole = cookieStore.get("bia_demo_role")?.value as UserRole | undefined;
    if (!demoRole) return null;

    const db = readDemoDb();
    const demoEmp = db.employees[0];

    if (demoRole === "admin") {
      return {
        user: {
          id: "user-demo-admin",
          email: "admin@betaice.id",
          role: "admin",
          isActive: true,
        },
        employee: {
          id: "emp-demo-admin",
          userId: "user-demo-admin",
          employeeCode: "ADM-001",
          fullName: "Admin / HR Beta Ice",
          avatarUrl: null,
          phone: "081200000000",
          position: "Admin / HR",
          branchId: "branch-unnes",
          branchName: "Beta Ice Tube (Cabang UNNES)",
          departmentName: "Admin Pemesanan / Depo",
          joinDate: "2022-01-01",
          shift: "Shift 1",
          employmentStatus: "Active",
          onboardingStatus: "Completed",
          dailyReportEnabled: true,
        },
        logoUrl: db.logoUrl,
      };
    }

    return {
      user: {
        id: "user-demo-emp",
        email: demoEmp?.email || "sales@betaice.id",
        role: "employee",
        isActive: true,
      },
      employee: demoEmp
        ? {
            id: demoEmp.id,
            userId: demoEmp.user_id,
            employeeCode: demoEmp.employee_code,
            fullName: demoEmp.full_name,
            avatarUrl: null,
            phone: demoEmp.phone,
            position: demoEmp.position,
            branchId: demoEmp.branch_id,
            branchName: demoEmp.branch_name,
            departmentName: "Sales Delivery",
            joinDate: demoEmp.join_date,
            shift: demoEmp.shift,
            employmentStatus: demoEmp.employment_status,
            onboardingStatus: demoEmp.onboarding_status,
            dailyReportEnabled: true,
          }
        : null,
      logoUrl: db.logoUrl,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;

  const [{ data: userRow }, { data: empRow }, { data: brandingRow }] =
    await Promise.all([
      supabase
        .from("users")
        .select("id, email, role, is_active")
        .eq("id", user.id)
        .single(),
      supabase
        .from("employees")
        .select(
          `
          id, user_id, employee_code, full_name, avatar_url, phone,
          position, branch_id, join_date, shift, employment_status,
          onboarding_status, daily_report_enabled,
          branches(name),
          departments(name)
        `
        )
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("platform_settings")
        .select("value")
        .eq("key", "branding")
        .maybeSingle(),
    ]);

  if (!userRow || !userRow.is_active) return null;

  const branchData = empRow?.branches as unknown as { name?: string } | null;
  const deptData = empRow?.departments as unknown as { name?: string } | null;
  const brandingVal = brandingRow?.value as { logoUrl?: string } | null;

  return {
    user: {
      id: userRow.id,
      email: userRow.email,
      role: userRow.role as UserRole,
      isActive: userRow.is_active,
    },
    employee: empRow
      ? {
          id: empRow.id,
          userId: empRow.user_id,
          employeeCode: empRow.employee_code,
          fullName: empRow.full_name,
          avatarUrl: empRow.avatar_url,
          phone: empRow.phone,
          position: empRow.position,
          branchId: empRow.branch_id,
          branchName: branchData?.name ?? "Beta Ice Tube (Cabang UNNES)",
          departmentName: deptData?.name ?? "Sales Delivery",
          joinDate: empRow.join_date,
          shift: empRow.shift as "Shift 1" | "Shift 2",
          employmentStatus: empRow.employment_status,
          onboardingStatus: empRow.onboarding_status,
          dailyReportEnabled: empRow.daily_report_enabled,
        }
      : null,
    logoUrl: brandingVal?.logoUrl || "/assets/images/beta-ice-logo.png",
  };
}

export async function requireAuth(requiredRole?: UserRole): Promise<AuthContextData> {
  const ctx = await getAuthContext();
  if (!ctx) {
    redirect("/login");
  }
  if (requiredRole && ctx.user.role !== requiredRole) {
    redirect("/dashboard");
  }
  return ctx;
}
