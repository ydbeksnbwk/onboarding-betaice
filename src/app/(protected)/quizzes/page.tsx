import React from "react";
import { requireAuth } from "@/lib/auth";
import { QuizzesClient } from "@/components/QuizzesClient";

export default async function QuizzesPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  await requireAuth();
  const sp = await searchParams;
  return <QuizzesClient initialQuizKey={sp.id} />;
}
