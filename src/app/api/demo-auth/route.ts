import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();
  const { role } = body as { role: "admin" | "employee" | "logout" };

  const response = NextResponse.json({ ok: true, role });

  if (role === "logout") {
    response.cookies.delete("bia_demo_role");
    return response;
  }

  response.cookies.set("bia_demo_role", role === "admin" ? "admin" : "employee", {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}
