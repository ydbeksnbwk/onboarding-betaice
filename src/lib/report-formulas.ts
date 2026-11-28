/**
 * BETA ICE ACADEMY — Verified Excel Workbook Formula Engine
 * Reference: AKHMAD DANIL 27 NOVEMBER 2026 SAMPANGAN SORE .xlsx (Sheet: MASTER)
 *
 * IMPORTANT: Formulas strictly mirror the verified workbook cells.
 * Any workbook quirks (e.g., C92 = SUM(E93:E102) vs D93:D102 Kredit) are
 * explicitly documented and flagged for admin confirmation rather than altered silently.
 */

export interface SalesRow {
  rowNumber: number;
  outletName: string;
  qty: number;
  price: number;
  notes?: string;
}

export interface StockInput {
  sisaStokSebelumnya: number; // C77
  sisaStokAkhir: number;      // C78
  esBagus: number;            // C79
  betaIceTube: number;        // C80
  bintang: number;            // C81
  ungaran: number;            // C82
  eventQty: number;           // C83
  operStok: number;           // C84
  repack: number;             // C85
}

export interface CashLineItem {
  id: string;
  label: string;
  amount: number;
  notes?: string;
}

export interface CashInput {
  omsetDebet: number;             // C90 = E71
  kelebihanMissDebet: number;     // C91
  kelebihanMissKredit: number;    // D91
  belumLunasItems: CashLineItem[]; // Rows 93-102 (Kredit D93:D102; note: Bensin was recorded in D102 with E102='BENSIN')
  tagihBlItems: CashLineItem[];    // Rows 104-115 (Debet C104:C115)
  pengeluaranBensin: number;       // Recorded in D102 in sample workbook
}

export interface WorkbookCalculationResult {
  salesTotalQty: number;          // C71 = SUM(C10:C70)
  salesTotalAmount: number;       // E71 = SUM(E10:E70)
  totalStokAwal: number;          // C76 = C77+C79+C80+C81+C82+C83+C84
  stockCalculatedOmsetQty: number;// Note A86: OMSET = STOK AWAL - STOK AKHIR - REPACK
  stockMatchesSalesQty: boolean;
  totalBelumLunas: number;
  totalTagihBl: number;
  totalDebet: number;             // C116 = Omset + Kelebihan/Miss(D) + Tagih BL
  totalKredit: number;            // D116 = Kelebihan/Miss(K) + Belum Lunas + Bensin
  cashReal: number;               // C117 = C116 - D116
  adminConfirmationFlags: string[];
}

export function calculateSalesRowTotal(qty: number, price: number): number {
  return Math.max(0, Number(qty) || 0) * Math.max(0, Number(price) || 0);
}

export function calculateWorkbookReport(
  salesRows: SalesRow[],
  stock: StockInput,
  cash: CashInput
): WorkbookCalculationResult {
  const salesTotalQty = salesRows.reduce((sum, r) => sum + (Number(r.qty) || 0), 0);
  const salesTotalAmount = salesRows.reduce(
    (sum, r) => sum + calculateSalesRowTotal(r.qty, r.price),
    0
  );

  // Formula C76: =C77+C79+C80+C81+C82+C83+C84
  const totalStokAwal =
    (Number(stock.sisaStokSebelumnya) || 0) +
    (Number(stock.esBagus) || 0) +
    (Number(stock.betaIceTube) || 0) +
    (Number(stock.bintang) || 0) +
    (Number(stock.ungaran) || 0) +
    (Number(stock.eventQty) || 0) +
    (Number(stock.operStok) || 0);

  // Note A86: OMSET = STOK AWAL - STOK AKHIR - REPACK
  const stockCalculatedOmsetQty =
    totalStokAwal - (Number(stock.sisaStokAkhir) || 0) - (Number(stock.repack) || 0);

  const stockMatchesSalesQty = stockCalculatedOmsetQty === salesTotalQty;

  const totalBelumLunas = cash.belumLunasItems.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0
  );
  const totalTagihBl = cash.tagihBlItems.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0
  );

  // Workbook C116 = SUM(C90:C115) - C92 => Omset (C90) + Kelebihan/Miss Debet (C91) + Tagih BL (C104:C115)
  const omsetDebet = Number(cash.omsetDebet) || salesTotalAmount;
  const totalDebet =
    omsetDebet + (Number(cash.kelebihanMissDebet) || 0) + totalTagihBl;

  // Workbook D116 = SUM(D90:D115) => Kelebihan/Miss Kredit (D91) + Belum Lunas (D93:D101) + Bensin (D102)
  const totalKredit =
    (Number(cash.kelebihanMissKredit) || 0) +
    totalBelumLunas +
    (Number(cash.pengeluaranBensin) || 0);

  // Workbook C117 = C116 - D116
  const cashReal = totalDebet - totalKredit;

  const adminConfirmationFlags: string[] = [
    'Pada workbook asli, sel C92 (=SUM(E93:E102)) dan C103 (=SUM(E104:E115)) merujuk ke kolom E (Keterangan), sedangkan nominal aktual diinput pada D93:D102 (Kredit) dan C104:C115 (Debet). Sistem menghitung berdasarkan kolom Debet/Kredit aktual sambil menunggu konfirmasi Admin jika ada penyesuaian template.',
    'Pada workbook asli, pengeluaran Bensin (Rp26.000) tercatat di baris D102 (dalam blok Belum Lunas) dengan keterangan E102="BENSIN". Di sistem digital, Pengeluaran Bensin dipisahkan field-nya namun tetap dijumlahkan ke Total Kredit (D116) sesuai rumus.',
  ];

  if (!stockMatchesSalesQty) {
    adminConfirmationFlags.push(
      `Selisih QTY: Omset Stok (${stockCalculatedOmsetQty}) berbeda dengan Total QTY Penjualan (${salesTotalQty}). Harap periksa kembali stok akhir, repack, atau input penjualan.`
    );
  }

  return {
    salesTotalQty,
    salesTotalAmount,
    totalStokAwal,
    stockCalculatedOmsetQty,
    stockMatchesSalesQty,
    totalBelumLunas,
    totalTagihBl,
    totalDebet,
    totalKredit,
    cashReal,
    adminConfirmationFlags,
  };
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

/**
 * Sample data directly from AKHMAD DANIL 27 NOVEMBER 2026 SAMPANGAN SORE .xlsx
 * Used for Module 07 (Daily Report Training) and automated formula verification.
 */
export const WORKBOOK_SAMPLE_DATA = {
  identity: {
    salesName: 'AKHMAD DANIL',
    date: '2026-11-27',
    displayDate: '27 NOVEMBER 2026',
    jalur: 'ALL SAMPANGAN',
    shift: 'SORE',
    armada: 'BEAT CORAK',
  },
  salesRows: [
    { rowNumber: 1, outletName: 'SAAD', qty: 2, price: 10000 },
    { rowNumber: 2, outletName: 'RETNO', qty: 2, price: 10000 },
    { rowNumber: 3, outletName: "TEH A'O", qty: 2, price: 10000 },
    { rowNumber: 4, outletName: 'IBUKU', qty: 1, price: 10000 },
    { rowNumber: 6, outletName: 'SARIWANGI', qty: 2, price: 10000 },
    { rowNumber: 7, outletName: 'ESTEHKU', qty: 1, price: 10000 },
    { rowNumber: 8, outletName: 'JOSJIS', qty: 1, price: 10000 },
    { rowNumber: 9, outletName: 'TEH SEMAR', qty: 2, price: 10000 },
    { rowNumber: 10, outletName: 'OM PUJI', qty: 2, price: 10000 },
    { rowNumber: 11, outletName: 'KAYON', qty: 1, price: 10000 },
    { rowNumber: 14, outletName: 'ANGKRINGAN BAROKAH', qty: 2, price: 10000 },
    { rowNumber: 16, outletName: 'BOCI', qty: 1, price: 10000 },
    { rowNumber: 17, outletName: 'SHOWROOM', qty: 7, price: 10000 },
    { rowNumber: 18, outletName: 'OMAH GEPREK', qty: 1, price: 10000 },
    { rowNumber: 19, outletName: 'WARTEG', qty: 1, price: 10000 },
    { rowNumber: 20, outletName: 'SEBLAK BAGEUR', qty: 1, price: 11000 },
    { rowNumber: 22, outletName: 'PAK DHI MENOREH', qty: 1, price: 10000 },
    { rowNumber: 23, outletName: 'ANGKRINGAN DEPO', qty: 1, price: 10000 },
    { rowNumber: 24, outletName: 'KANTIN AKPELNI', qty: 3, price: 10000 },
    { rowNumber: 25, outletName: 'SEGO OBONG', qty: 2, price: 10000 },
    { rowNumber: 26, outletName: 'TEH DESA KARANGREJO', qty: 3, price: 10000 },
    { rowNumber: 27, outletName: 'SARTIM RW', qty: 2, price: 10000 },
    { rowNumber: 28, outletName: 'MAU KOPI', qty: 1, price: 10000 },
    { rowNumber: 45, outletName: 'DJAYANTI', qty: 1, price: 9000 },
    { rowNumber: 46, outletName: 'SUNJOYO', qty: 4, price: 9000 },
    { rowNumber: 47, outletName: 'PANDHAWA', qty: 4, price: 9000 },
    { rowNumber: 49, outletName: 'TEH KOTA MENOREH', qty: 1, price: 9000 },
    { rowNumber: 50, outletName: 'TEH KOTA X PANCUR', qty: 2, price: 8000 },
    { rowNumber: 51, outletName: 'ANAN', qty: 5, price: 8000 },
    { rowNumber: 52, outletName: 'FROSTEA', qty: 4, price: 8000 },
    { rowNumber: 53, outletName: 'PRAU', qty: 3, price: 8000 },
    { rowNumber: 54, outletName: 'ROYALTEA', qty: 1, price: 8000 },
    { rowNumber: 55, outletName: 'RAJA RINTEL', qty: 4, price: 8000 },
    { rowNumber: 56, outletName: 'JERUK PERAS', qty: 2, price: 8000 },
    { rowNumber: 59, outletName: 'RAYA TUGU', qty: 2, price: 8000 },
    { rowNumber: 60, outletName: 'RAYA MENOREH', qty: 5, price: 8000 },
  ] as SalesRow[],
  stock: {
    sisaStokSebelumnya: 153,
    sisaStokAkhir: 66,
    esBagus: 0,
    betaIceTube: 0,
    bintang: 0,
    ungaran: 0,
    eventQty: 0,
    operStok: 0,
    repack: 7,
  } as StockInput,
  cash: {
    omsetDebet: 735000,
    kelebihanMissDebet: 0,
    kelebihanMissKredit: 0,
    belumLunasItems: [{ id: 'bl-1', label: 'RAYA ADAM', amount: 56000 }],
    tagihBlItems: [
      { id: 'tbl-1', label: 'DJAYANTI 26/11', amount: 27000 },
      { id: 'tbl-2', label: 'TEH SEMAR 26/11', amount: 60000 },
    ],
    pengeluaranBensin: 26000,
  } as CashInput,
};
