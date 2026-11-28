# BETA ICE ACADEMY — Panduan Instalasi & Deployment

Platform Onboarding, Training, Evaluasi, dan Pelaporan Operasional Sales Delivery **Beta Ice Tube**.

## 1. Prasyarat
- Node.js 20+ & npm
- Akun & Project **Supabase** (PostgreSQL + Auth + Storage)

## 2. Setup Database & Storage Supabase
1. Buat project baru di [Supabase Dashboard](https://supabase.com).
2. Buka **SQL Editor** dan jalankan file migrasi secara berurutan:
   - `supabase/migrations/001_initial_schema.sql` (membuat 25 tabel + Row Level Security)
   - `supabase/seed.sql` (mengisi data cabang UNNES/Sampangan/Cepu, 9 modul, SOP Ramadhan, dan pengaturan awal)
3. Buka **Storage** di Supabase Dashboard dan buat 2 bucket publik:
   - `daily-report-attachments` (untuk foto nota bensin, bar bensin before/after, bongkaran, depo before/after)
   - `platform-assets` (untuk upload logo resmi Beta Ice dari Admin Settings)

## 3. Membuat Akun Admin Pertama
1. Di Supabase Dashboard → **Authentication → Users → Add User**, buat akun Admin (misalnya `admin@betaice.id`).
2. Salin `UUID` user tersebut, lalu jalankan di SQL Editor:
```sql
INSERT INTO public.users (id, email, role, is_active)
VALUES ('<UUID_ADMIN>', 'admin@betaice.id', 'admin', TRUE);

INSERT INTO public.employees (user_id, employee_code, full_name, position, branch_id, shift, employment_status, onboarding_status)
VALUES ('<UUID_ADMIN>', 'ADM-001', 'Admin Beta Ice', 'Admin / HR', '11111111-1111-1111-1111-111111111101', 'Shift 1', 'Active', 'Completed');
```
3. Setelah login sebagai Admin, Anda dapat menambahkan akun karyawan Sales Delivery langsung dari menu **Manajemen Karyawan** (`/admin/employees`).

## 4. Konfigurasi Environment Variables
Salin `.env.example` menjadi `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 5. Menjalankan Secara Lokal
```bash
npm install
npm run dev
```
Buka `http://localhost:3000`.

## 6. Verifikasi Build Produksi & Formula
```bash
npm run build
npm run start
```
Untuk memverifikasi rumus workbook `MASTER` (`AKHMAD DANIL 27 NOVEMBER 2026 SAMPANGAN SORE.xlsx`):
- Total QTY Penjualan = `80`
- Total Penjualan = `Rp735.000`
- Total Stok Awal = `153`
- Omset Stok (`153 - 66 - 7`) = `80`
- Total Debet = `Rp822.000`, Total Kredit = `Rp82.000`, **Cash Real = `Rp740.000`**

## 7. Deployment (Vercel)
1. Push repository ke GitHub.
2. Import project di Vercel.
3. Masukkan seluruh Environment Variables (`.env.local`) di Vercel Project Settings.
4. Deploy!
