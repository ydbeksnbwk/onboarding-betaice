import React from "react";
import { requireAuth } from "@/lib/auth";
import { ReportTrainingClient } from "@/components/ReportTrainingClient";

export default async function ReportTrainingPage() {
  await requireAuth();
  return <ReportTrainingClient />;
}
