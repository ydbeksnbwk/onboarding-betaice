"use client";

import React, { useState } from "react";
import { CheckCircle2, AlertCircle, Calculator } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function StockExercise() {
  const [stokAwalInput, setStokAwalInput] = useState("");
  const [omsetInput, setOmsetInput] = useState("");
  const [checked, setChecked] = useState(false);

  // Simulation numbers: Sisa Sebelumnya = 120, Beta Ice Tube masuk = 40, Oper Stok = 10, Sisa Akhir = 55, Repack = 5
  const expectedStokAwal = 170; // 120 + 40 + 10
  const expectedOmset = 110; // 170 - 55 - 5

  const isStokAwalRight = Number(stokAwalInput) === expectedStokAwal;
  const isOmsetRight = Number(omsetInput) === expectedOmset;

  return (
    <Card className="border-[#4DA9E8]/40">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-4 w-4 text-[#1D70B7]" />
          Latihan Perhitungan Stok (Simulasi)
        </CardTitle>
        <CardDescription>
          Hitung Total Stok Awal dan Omset QTY menggunakan rumus resmi Beta Ice
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-xl bg-[#F5F8FC] p-4 border border-slate-200 text-xs space-y-1.5">
          <p className="font-semibold text-[#092C5C]">Data Simulasi Depo:</p>
          <p>• Sisa Stok Sebelumnya: <strong>120</strong> pack</p>
          <p>• Bongkaran Beta Ice Tube: <strong>40</strong> pack</p>
          <p>• Oper Stok: <strong>10</strong> pack</p>
          <p>• Sisa Stok Akhir: <strong>55</strong> pack</p>
          <p>• Repack (es kempes): <strong>5</strong> pack</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#172B4D] mb-1">
              1. Total Stok Awal (Sisa Sebelumnya + Stok Masuk)
            </label>
            <input
              type="number"
              value={stokAwalInput}
              onChange={(e) => {
                setStokAwalInput(e.target.value);
                setChecked(false);
              }}
              placeholder="Masukkan angka..."
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#172B4D] mb-1">
              2. Omset QTY (Stok Awal - Stok Akhir - Repack)
            </label>
            <input
              type="number"
              value={omsetInput}
              onChange={(e) => {
                setOmsetInput(e.target.value);
                setChecked(false);
              }}
              placeholder="Masukkan angka..."
              className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <Button onClick={() => setChecked(true)} size="sm">
          Periksa Jawaban
        </Button>

        {checked && (
          <div
            className={`rounded-xl p-3.5 text-xs flex items-start gap-2.5 ${
              isStokAwalRight && isOmsetRight
                ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                : "bg-amber-50 border border-amber-200 text-amber-800"
            }`}
          >
            {isStokAwalRight && isOmsetRight ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            )}
            <div>
              <p className="font-semibold">
                {isStokAwalRight && isOmsetRight
                  ? "Benar Sempurna!"
                  : "Periksa Kembali Perhitungan Anda"}
              </p>
              <p className="mt-1">
                • Total Stok Awal = 120 + 40 + 10 = <strong>170</strong> ({isStokAwalRight ? "Benar" : "Belum tepat"})
                <br />• Omset QTY = 170 - 55 - 5 = <strong>110</strong> ({isOmsetRight ? "Benar" : "Belum tepat"})
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
