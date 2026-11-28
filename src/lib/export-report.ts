import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  calculateSalesRowTotal,
  calculateWorkbookReport,
  formatRupiah,
  type SalesRow,
  type StockInput,
  type CashInput,
} from "./report-formulas";

export interface ExportReportPayload {
  salesName: string;
  reportDate: string;
  branchName: string;
  jalur: string;
  shift: string;
  armada: string;
  salesRows: SalesRow[];
  stock: StockInput;
  cash: CashInput;
}

export function exportReportToExcel(payload: ExportReportPayload) {
  const calc = calculateWorkbookReport(payload.salesRows, payload.stock, payload.cash);
  const aoa: (string | number)[][] = [
    ["LAPORAN PENJUALAN HARIAN"],
    [`"BETA ICE TUBE - ${payload.branchName}"`],
    [`Nama Sales : ${payload.salesName}`, "", "", `Tanggal : ${payload.reportDate}`, "", `Jalur : ${payload.jalur}`],
    [`Shift : ${payload.shift}`, "", "", `Armada : ${payload.armada}`],
    [],
    ["NO", "NAMA OUTLET", "QTY", "HARGA", "TOTAL", "KET"],
    ...payload.salesRows.map((r, i) => [
      i + 1,
      r.outletName,
      r.qty,
      r.price,
      calculateSalesRowTotal(r.qty, r.price),
      r.notes || "",
    ]),
    ["TOTAL", "", calc.salesTotalQty, "", calc.salesTotalAmount, ""],
    [],
    ["LAPORAN STOK"],
    ["NO", "ITEM", "QTY"],
    [1, "TOTAL STOK AWAL", calc.totalStokAwal],
    [2, "SISA STOK SEBELUMNYA", payload.stock.sisaStokSebelumnya],
    [3, "SISA STOK AKHIR", payload.stock.sisaStokAkhir],
    [4, "ES BAGUS", payload.stock.esBagus],
    [5, "BETA ICE TUBE", payload.stock.betaIceTube],
    [6, "BINTANG", payload.stock.bintang],
    [7, "UNGARAN", payload.stock.ungaran],
    [8, "event", payload.stock.eventQty],
    [9, "OPER STOK", payload.stock.operStok],
    [10, "REPACK", payload.stock.repack],
    ["NOTE : '1 = (2+4+5+6+7+8+9)' ; 'OMSET = STOK AWAL-STOK AKHIR (1) - REPACK'"],
    [],
    ["LAPORAN KAS"],
    ["NO", "ITEM", "DEBET", "KREDIT", "KETERANGAN"],
    [1, "OMSET", calc.salesTotalAmount, 0, ""],
    [2, "KELEBIHAN/MISS", payload.cash.kelebihanMissDebet, payload.cash.kelebihanMissKredit, ""],
    [3, "BELUM LUNAS", 0, 0, ""],
    ...payload.cash.belumLunasItems.map((b) => ["", b.label, 0, b.amount, b.notes || ""]),
    ["", "-", 0, payload.cash.pengeluaranBensin, "BENSIN"],
    [4, "TAGIH BL :", 0, 0, ""],
    ...payload.cash.tagihBlItems.map((t) => ["", t.label, t.amount, 0, t.notes || ""]),
    ["TOTAL", "", calc.totalDebet, calc.totalKredit, ""],
    ["CASH REAL", "", calc.cashReal, "", ""],
  ];

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  XLSX.utils.book_append_sheet(wb, ws, "MASTER");
  XLSX.writeFile(
    wb,
    `LAPORAN_${payload.salesName.replace(/\s+/g, "_")}_${payload.reportDate}.xlsx`
  );
}

export function exportReportToPdf(payload: ExportReportPayload) {
  const calc = calculateWorkbookReport(payload.salesRows, payload.stock, payload.cash);
  const doc = new jsPDF();

  doc.setFontSize(14);
  doc.text("LAPORAN PENJUALAN HARIAN — BETA ICE TUBE", 14, 16);
  doc.setFontSize(9);
  doc.text(
    `Sales: ${payload.salesName} | Tanggal: ${payload.reportDate} | Cabang: ${payload.branchName}`,
    14,
    23
  );
  doc.text(
    `Jalur: ${payload.jalur} | Shift: ${payload.shift} | Armada: ${payload.armada}`,
    14,
    28
  );

  autoTable(doc, {
    startY: 33,
    head: [["NO", "NAMA OUTLET", "QTY", "HARGA", "TOTAL", "KET"]],
    body: [
      ...payload.salesRows.map((r, i) => [
        i + 1,
        r.outletName,
        r.qty,
        formatRupiah(r.price),
        formatRupiah(calculateSalesRowTotal(r.qty, r.price)),
        r.notes || "-",
      ]),
      ["TOTAL", "", calc.salesTotalQty, "", formatRupiah(calc.salesTotalAmount), ""],
    ],
    styles: { fontSize: 8 },
  });

  const afterSalesY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

  autoTable(doc, {
    startY: afterSalesY,
    head: [["LAPORAN STOK", "QTY", "LAPORAN KAS", "DEBET", "KREDIT"]],
    body: [
      ["Total Stok Awal", calc.totalStokAwal, "Omset", formatRupiah(calc.salesTotalAmount), "-"],
      ["Sisa Stok Sebelumnya", payload.stock.sisaStokSebelumnya, "Tagih BL", formatRupiah(calc.totalTagihBl), "-"],
      ["Sisa Stok Akhir", payload.stock.sisaStokAkhir, "Belum Lunas", "-", formatRupiah(calc.totalBelumLunas)],
      ["Repack", payload.stock.repack, "Pengeluaran Bensin", "-", formatRupiah(payload.cash.pengeluaranBensin)],
      ["Omset QTY (Stok)", calc.stockCalculatedOmsetQty, "CASH REAL", formatRupiah(calc.cashReal), ""],
    ],
    styles: { fontSize: 8 },
  });

  doc.save(`LAPORAN_${payload.salesName.replace(/\s+/g, "_")}_${payload.reportDate}.pdf`);
}
