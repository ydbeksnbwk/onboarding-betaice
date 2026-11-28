"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ModuleCompleteButton({
  moduleNumber,
  initialCompleted,
}: {
  moduleNumber: number;
  initialCompleted: boolean;
}) {
  const router = useRouter();
  const [completed, setCompleted] = useState(initialCompleted);
  const [loading, setLoading] = useState(false);

  async function toggleComplete() {
    setLoading(true);
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moduleNumber,
          isCompleted: !completed,
        }),
      });
      if (res.ok) {
        setCompleted(!completed);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      onClick={toggleComplete}
      disabled={loading}
      variant={completed ? "outline" : "primary"}
      className={completed ? "border-emerald-300 text-emerald-700 bg-emerald-50 hover:bg-emerald-100" : ""}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <CheckCircle2 className="h-4 w-4" />
      )}
      {completed ? "Modul Selesai Dipelajari (Klik untuk Batal)" : "Tandai Modul Selesai"}
    </Button>
  );
}
