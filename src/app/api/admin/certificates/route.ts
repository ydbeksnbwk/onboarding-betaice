import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAuthContext } from "@/lib/auth";
import { isSupabaseConfigured, readDemoDb, writeDemoDb } from "@/lib/demo-store";

export async function POST(request: Request) {
  const auth = await getAuthContext();
  if (!auth || auth.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { employeeId, issuedByName } = body as {
    employeeId: string;
    issuedByName: string;
  };

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    const emp = db.employees.find((e) => e.id === employeeId);
    if (!emp) return NextResponse.json({ error: "Karyawan tidak ditemukan" }, { status: 404 });
    const certNum = `BIA-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const cert = {
      id: `cert-${Date.now()}`,
      employee_id: emp.id,
      certificate_number: certNum,
      employee_name: emp.full_name,
      position: emp.position,
      branch_name: emp.branch_name,
      graduation_date: new Date().toISOString().slice(0, 10),
      issued_by_name: issuedByName || "Manager Operasional Beta Ice",
      status: "Issued",
    };
    db.certificates = db.certificates.filter((c) => c.employee_id !== emp.id);
    db.certificates.push(cert);
    emp.onboarding_status = "Completed";
    emp.employment_status = "Active";
    writeDemoDb(db);
    return NextResponse.json({ certificate: cert });
  }

  const supabase = await createClient();
  const { data: emp } = await supabase
    .from("employees")
    .select("id, full_name, position, branches(name)")
    .eq("id", employeeId)
    .single();

  if (!emp) {
    return NextResponse.json({ error: "Karyawan tidak ditemukan" }, { status: 404 });
  }

  const branchName =
    (emp.branches as unknown as { name?: string } | null)?.name ||
    "Beta Ice Tube (Cabang UNNES)";
  const certNum = `BIA-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const { data: cert, error } = await supabase
    .from("certificates")
    .upsert(
      {
        employee_id: emp.id,
        certificate_number: certNum,
        employee_name: emp.full_name,
        position: emp.position,
        branch_name: branchName,
        graduation_date: new Date().toISOString().slice(0, 10),
        issued_by_name: issuedByName || "Manager Operasional Beta Ice",
        status: "Issued",
      },
      { onConflict: "employee_id" }
    )
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase
    .from("employees")
    .update({ onboarding_status: "Completed", employment_status: "Active" })
    .eq("id", emp.id);

  return NextResponse.json({ certificate: cert });
}
