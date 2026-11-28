import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getAuthContext } from "@/lib/auth";
import { isSupabaseConfigured, readDemoDb, writeDemoDb } from "@/lib/demo-store";

export async function PATCH(request: Request) {
  const auth = await getAuthContext();
  if (!auth || auth.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const { reportId, status, revisionNotes } = body as {
    reportId: string;
    status: "Under Review" | "Revision Required" | "Approved";
    revisionNotes?: string;
  };

  if (!isSupabaseConfigured()) {
    const db = readDemoDb();
    db.dailyReports = db.dailyReports.map((r) =>
      r.id === reportId
        ? { ...r, status, revision_notes: revisionNotes || null }
        : r
    );
    writeDemoDb(db);
    return NextResponse.json({ ok: true });
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("daily_reports")
    .update({
      status,
      revision_notes: revisionNotes || null,
      reviewed_by: auth.user.id,
      reviewed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", reportId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.from("audit_logs").insert({
    user_id: auth.user.id,
    actor_name: auth.employee?.fullName || auth.user.email,
    action: `REVIEW_DAILY_REPORT_${status.toUpperCase()}`,
    entity_type: "daily_report",
    entity_id: reportId,
    details: { status, revisionNotes },
  });

  return NextResponse.json({ ok: true });
}
