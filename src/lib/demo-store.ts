import fs from "fs";
import path from "path";
import { COMPANY_PROFILE, WORKBOOK_SAMPLE_DATA } from "./report-formulas-proxy";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

const DB_PATH = process.env.VERCEL
  ? "/tmp/.demo-db.json"
  : path.join(process.cwd(), ".demo-db.json");

export interface DemoDb {
  logoUrl: string;
  companyMission: string;
  companyAddress: string;
  branches: {
    id: string;
    code: string;
    name: string;
    address: string;
    coverage_area: string;
    operational_year: number;
    is_active: boolean;
  }[];
  employees: {
    id: string;
    user_id: string;
    employee_code: string;
    full_name: string;
    email: string;
    phone: string | null;
    position: string;
    branch_id: string;
    branch_name: string;
    join_date: string;
    shift: "Shift 1" | "Shift 2";
    employment_status: string;
    onboarding_status:
      | "Not Started"
      | "In Progress"
      | "Waiting for Assessment"
      | "Needs Improvement"
      | "Completed";
    is_active: boolean;
  }[];
  modules: {
    id: string;
    module_number: number;
    slug: string;
    title: string;
    subtitle: string;
    description: string;
    estimated_minutes: number;
    is_required: boolean;
    is_published: boolean;
    sort_order: number;
  }[];
  completedModules: Record<string, number[]>; // employeeId -> moduleNumbers
  simulationScores: Record<string, Record<string, number>>; // employeeId -> { code: score }
  quizAttempts: {
    id: string;
    employee_id: string;
    quiz_key: string;
    is_final_assessment: boolean;
    percentage: number;
    passed: boolean;
    submitted_at: string;
  }[];
  reportPractices: {
    id: string;
    employee_id: string;
    practice_title: string;
    calculated_omset: number;
    calculated_cash_real: number;
    is_accurate: boolean;
    submitted_at: string;
  }[];
  dailyReports: {
    id: string;
    employee_id: string;
    employee_name: string;
    branch_name: string;
    report_date: string;
    route_jalur: string;
    shift: string;
    armada: string;
    status: "Draft" | "Submitted" | "Under Review" | "Revision Required" | "Approved";
    total_qty: number;
    total_sales: number;
    total_cash_real: number;
    revision_notes: string | null;
  }[];
  practicalAssessments: {
    id: string;
    employee_id: string;
    evaluator_name: string;
    assessment_date: string;
    overall_status: "Not Assessed" | "In Progress" | "Passed" | "Needs Improvement";
    total_score: number;
    max_score: number;
    trainer_notes: string | null;
    items: {
      item_number: number;
      criterion: string;
      status: string;
      score: number;
      max_score: number;
      notes: string | null;
    }[];
  }[];
  certificates: {
    id: string;
    employee_id: string;
    certificate_number: string;
    employee_name: string;
    position: string;
    branch_name: string;
    graduation_date: string;
    issued_by_name: string;
    status: string;
  }[];
  sops: {
    id: string;
    title: string;
    version: string;
    effective_date: string;
    is_ramadhan_sop: boolean;
    is_active: boolean;
    file_url: string;
  }[];
  customLessons: {
    id: string;
    module_id: string;
    title: string;
    content_markdown: string;
  }[];
}

function getInitialDb(): DemoDb {
  return {
    logoUrl: "/assets/images/beta-ice-logo.png",
    companyMission: COMPANY_PROFILE.mission,
    companyAddress: COMPANY_PROFILE.address,
    branches: [
      {
        id: "branch-unnes",
        code: "UNNES",
        name: "Beta Ice Tube (Cabang UNNES)",
        address:
          "Jl. Kolonel HR Hadijanto No. 19, Sekaran, Kec. Gunungpati, Kota Semarang, Jawa Tengah 50229",
        coverage_area: "Sekaran, Banaran, Patemon, Kalisegoro, dan sekitarnya",
        operational_year: 2022,
        is_active: true,
      },
      {
        id: "branch-sampangan",
        code: "SAMPANGAN",
        name: "Beta Ice Tube (Cabang Sampangan)",
        address: "Kawasan Sampangan, Kota Semarang, Jawa Tengah",
        coverage_area: "Sampangan, Menoreh, Karangrejo, dan sekitarnya",
        operational_year: 2022,
        is_active: true,
      },
      {
        id: "branch-cepu",
        code: "CEPU",
        name: "Beta Ice Tube (Cabang Cepu)",
        address: "Kawasan Cepu, Kabupaten Blora, Jawa Tengah",
        coverage_area: "Cepu dan sekitarnya",
        operational_year: 2022,
        is_active: true,
      },
    ],
    employees: [
      {
        id: "emp-demo-1",
        user_id: "user-demo-emp",
        employee_code: "SD-001",
        full_name: "Akhmad Danil",
        email: "sales@betaice.id",
        phone: "081234567890",
        position: "Sales Delivery",
        branch_id: "branch-unnes",
        branch_name: "Beta Ice Tube (Cabang UNNES)",
        join_date: "2026-11-01",
        shift: "Shift 1",
        employment_status: "Onboarding",
        onboarding_status: "In Progress",
        is_active: true,
      },
    ],
    modules: [
      {
        id: "mod-1",
        module_number: 1,
        slug: "welcome-to-beta-ice",
        title: "WELCOME TO BETA ICE TUBE",
        subtitle: "Pengenalan Perusahaan & Cabang UNNES",
        description:
          "Profil resmi Beta Ice Tube, jaringan operasional UNNES–Sampangan–Cepu, misi operasional, katalog produk, target pasar, dan struktur operasional.",
        estimated_minutes: 25,
        is_required: true,
        is_published: true,
        sort_order: 1,
      },
      {
        id: "mod-2",
        module_number: 2,
        slug: "product-knowledge",
        title: "PRODUCT KNOWLEDGE",
        subtitle: "Mengenal Produk & Standar Kualitas Es",
        description:
          "Karakteristik Es Kristal Reguler (5 kg, 10 kg, 20 kg), Es Kristal Kecil/Halus, Es Serut Kristal, Cooler Box, serta deteksi es kempes.",
        estimated_minutes: 30,
        is_required: true,
        is_published: true,
        sort_order: 2,
      },
      {
        id: "mod-3",
        module_number: 3,
        slug: "job-description",
        title: "JOB DESCRIPTION SALES DELIVERY",
        subtitle: "Peran, Tugas Utama & Hubungan Kerja",
        description:
          "12 tugas utama Sales Delivery serta koordinasi dengan Admin Pemesanan/Depo, Customer, dan Shift berikutnya.",
        estimated_minutes: 25,
        is_required: true,
        is_published: true,
        sort_order: 3,
      },
      {
        id: "mod-4",
        module_number: 4,
        slug: "official-sop",
        title: "OFFICIAL SOP TRAINING",
        subtitle: "SOP Kerja Sales Delivery (Shift 1 & Shift 2)",
        description:
          "Prosedur resmi SOP Bulan Ramadhan: Shift 1 (07.00–15.30 WIB), Shift 2 (13.30–22.00 WIB), operasional bensin, penampilan, dan prinsip kerja.",
        estimated_minutes: 45,
        is_required: true,
        is_published: true,
        sort_order: 4,
      },
      {
        id: "mod-5",
        module_number: 5,
        slug: "customer-service",
        title: "CUSTOMER SERVICE TRAINING",
        subtitle: "Komunikasi WhatsApp & Penanganan Komplain",
        description:
          "Cara menerima order, membalas chat ramah & jelas, menangani komplain keterlambatan, perubahan jumlah, dan penagihan belum lunas.",
        estimated_minutes: 30,
        is_required: true,
        is_published: true,
        sort_order: 5,
      },
      {
        id: "mod-6",
        module_number: 6,
        slug: "stock-management",
        title: "STOCK MANAGEMENT",
        subtitle: "Pengelolaan Stok Depo & Serah Terima Shift",
        description:
          "Menghitung stok sebelumnya, stok awal, bongkaran, repack es kempes, stok akhir, dan serah terima antarshift.",
        estimated_minutes: 35,
        is_required: true,
        is_published: true,
        sort_order: 6,
      },
      {
        id: "mod-7",
        module_number: 7,
        slug: "daily-report-training",
        title: "DAILY REPORT TRAINING",
        subtitle: "Pemetaan Workbook & Latihan Laporan Harian",
        description:
          "Bedah format MASTER Excel: Laporan Penjualan Harian, Laporan Stok, Laporan Kas (Debet/Kredit), dan latihan kalkulator laporan.",
        estimated_minutes: 45,
        is_required: true,
        is_published: true,
        sort_order: 7,
      },
      {
        id: "mod-8",
        module_number: 8,
        slug: "work-simulation",
        title: "WORK SIMULATION",
        subtitle: "11 Simulasi Kerja Interaktif (A–K)",
        description:
          "Simulasi situasi nyata dari persiapan kerja, cek stok, pengiriman, isi bensin, hingga penutupan shift.",
        estimated_minutes: 45,
        is_required: true,
        is_published: true,
        sort_order: 8,
      },
      {
        id: "mod-9",
        module_number: 9,
        slug: "final-assessment",
        title: "FINAL ASSESSMENT",
        subtitle: "Ujian Akhir Kelulusan Onboarding",
        description:
          "Ujian komprehensif mencakup seluruh materi: profil, produk, SOP Shift 1 & 2, CS, stok, bensin, dan laporan harian.",
        estimated_minutes: 40,
        is_required: true,
        is_published: true,
        sort_order: 9,
      },
    ],
    completedModules: {
      "emp-demo-1": [1],
    },
    simulationScores: {},
    quizAttempts: [],
    reportPractices: [],
    dailyReports: [
      {
        id: "rep-sample-1",
        employee_id: "emp-demo-1",
        employee_name: "Akhmad Danil",
        branch_name: "Beta Ice Tube (Cabang Sampangan)",
        report_date: "2026-11-27",
        route_jalur: "ALL SAMPANGAN",
        shift: "Shift 2",
        armada: "BEAT CORAK",
        status: "Approved",
        total_qty: 80,
        total_sales: WORKBOOK_SAMPLE_DATA.cash.omsetDebet,
        total_cash_real: 740000,
        revision_notes: null,
      },
    ],
    practicalAssessments: [],
    certificates: [],
    sops: [
      {
        id: "sop-1",
        title: "SOP KERJA SALES DELIVERY BETA ICE BULAN RAMADHAN (Shift 1 & Shift 2)",
        version: "v1.0 - Ramadhan",
        effective_date: "2026-03-01",
        is_ramadhan_sop: true,
        is_active: true,
        file_url: "/assets/docs/SOP_KERJA_SALES_DELIVERY_BETA_ICE.pdf",
      },
    ],
    customLessons: [],
  };
}

export function readDemoDb(): DemoDb {
  try {
    if (fs.existsSync(DB_PATH)) {
      return JSON.parse(fs.readFileSync(DB_PATH, "utf-8")) as DemoDb;
    }
  } catch {
    // Fallback to initial
  }
  const initial = getInitialDb();
  writeDemoDb(initial);
  return initial;
}

export function writeDemoDb(db: DemoDb) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch {
    // Ignore write error in read-only environments
  }
}
