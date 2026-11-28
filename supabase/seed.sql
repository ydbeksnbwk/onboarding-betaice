-- ============================================================
-- BETA ICE ACADEMY — Seed Data
-- ============================================================

-- Branches
INSERT INTO public.branches (id, code, name, address, coverage_area, operational_year, is_active) VALUES
  ('11111111-1111-1111-1111-111111111101', 'UNNES', 'Beta Ice Tube (Cabang UNNES)', 'Jl. Kolonel HR Hadijanto No. 19, Sekaran, Kec. Gunungpati, Kota Semarang, Jawa Tengah 50229', 'Sekaran, Banaran, Patemon, Kalisegoro, dan sekitarnya', 2022, TRUE),
  ('11111111-1111-1111-1111-111111111102', 'SAMPANGAN', 'Beta Ice Tube (Cabang Sampangan)', 'Kawasan Sampangan, Kota Semarang, Jawa Tengah', 'Sampangan, Menoreh, Karangrejo, dan sekitarnya', 2022, TRUE),
  ('11111111-1111-1111-1111-111111111103', 'CEPU', 'Beta Ice Tube (Cabang Cepu)', 'Kawasan Cepu, Kabupaten Blora, Jawa Tengah', 'Cepu dan sekitarnya', 2022, TRUE)
ON CONFLICT (code) DO NOTHING;

-- Departments
INSERT INTO public.departments (id, name, description) VALUES
  ('22222222-2222-2222-2222-222222222201', 'Sales Delivery', 'Petugas pengiriman es kristal, pelayanan outlet, pengelolaan armada, stok depo, dan laporan harian.'),
  ('22222222-2222-2222-2222-222222222202', 'Admin Pemesanan / Depo', 'Admin penerima order, pengatur jadwal pengiriman, dan verifikator laporan operasional depo.')
ON CONFLICT (name) DO NOTHING;

-- Platform Settings
INSERT INTO public.platform_settings (key, value) VALUES
  ('branding', '{"logoUrl": "/assets/images/beta-ice-logo.png", "platformName": "BETA ICE ACADEMY", "programName": "SALES DELIVERY ONBOARDING", "tagline": "LEARN. UNDERSTAND. DELIVER."}'::jsonb),
  ('company_profile', '{"unitName": "Beta Ice Tube (Cabang UNNES)", "operationalYear": 2022, "address": "Jl. Kolonel HR Hadijanto No. 19, Sekaran, Kec. Gunungpati, Kota Semarang, Jawa Tengah 50229", "coverage": ["Sekaran", "Banaran", "Patemon", "Kalisegoro", "Wilayah sekitarnya"], "network": ["UNNES", "Sampangan", "Cepu"], "mission": "Menyediakan pasokan es kristal yang higienis, tepat jumlah, dan tepat waktu guna mendukung kelangsungan usaha kuliner dan minuman di sekitar kawasan kampus."}'::jsonb),
  ('operational_flags', '{"dailyReportEnabled": true, "ramadhanSopActive": true, "requireAdminConfirmationForCashQuirks": true}'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- 9 Training Modules
INSERT INTO public.training_modules (id, module_number, slug, title, subtitle, description, category, is_required, sort_order, estimated_minutes, is_published) VALUES
  ('33333333-3333-3333-3333-333333333301', 1, 'welcome-to-beta-ice', 'WELCOME TO BETA ICE TUBE', 'Pengenalan Perusahaan & Cabang UNNES', 'Profil resmi Beta Ice Tube, jaringan operasional UNNES–Sampangan–Cepu, misi operasional, katalog produk, target pasar, dan struktur operasional.', 'Company', TRUE, 1, 25, TRUE),
  ('33333333-3333-3333-3333-333333333302', 2, 'product-knowledge', 'PRODUCT KNOWLEDGE', 'Mengenal Produk & Standar Kualitas Es', 'Karakteristik Es Kristal Reguler (5 kg, 10 kg, 20 kg), Es Kristal Kecil/Halus, Es Serut Kristal, Cooler Box, serta deteksi es kempes.', 'Product', TRUE, 2, 30, TRUE),
  ('33333333-3333-3333-3333-333333333303', 3, 'job-description', 'JOB DESCRIPTION SALES DELIVERY', 'Peran, Tugas Utama & Hubungan Kerja', '12 tugas utama Sales Delivery serta koordinasi dengan Admin Pemesanan/Depo, Customer, dan Shift berikutnya.', 'Role', TRUE, 3, 25, TRUE),
  ('33333333-3333-3333-3333-333333333304', 4, 'official-sop', 'OFFICIAL SOP TRAINING', 'SOP Kerja Sales Delivery (Shift 1 & Shift 2)', 'Prosedur resmi SOP Bulan Ramadhan: Shift 1 (07.00–15.30 WIB), Shift 2 (13.30–22.00 WIB), operasional bensin, penampilan, dan prinsip kerja.', 'SOP', TRUE, 4, 45, TRUE),
  ('33333333-3333-3333-3333-333333333305', 5, 'customer-service', 'CUSTOMER SERVICE TRAINING', 'Komunikasi WhatsApp & Penanganan Komplain', 'Cara menerima order, membalas chat ramah & jelas, menangani komplain keterlambatan, perubahan jumlah, dan penagihan belum lunas.', 'Service', TRUE, 5, 30, TRUE),
  ('33333333-3333-3333-3333-333333333306', 6, 'stock-management', 'STOCK MANAGEMENT', 'Pengelolaan Stok Depo & Serah Terima Shift', 'Menghitung stok sebelumnya, stok awal, bongkaran, repack es kempes, stok akhir, dan serah terima antarshift.', 'Operations', TRUE, 6, 35, TRUE),
  ('33333333-3333-3333-3333-333333333307', 7, 'daily-report-training', 'DAILY REPORT TRAINING', 'Pemetaan Workbook & Latihan Laporan Harian', 'Bedah format MASTER Excel: Laporan Penjualan Harian, Laporan Stok, Laporan Kas (Debet/Kredit), dan latihan kalkulator laporan.', 'Reporting', TRUE, 7, 45, TRUE),
  ('33333333-3333-3333-3333-333333333308', 8, 'work-simulation', 'WORK SIMULATION', '11 Simulasi Kerja Interaktif (A–K)', 'Simulasi situasi nyata dari persiapan kerja, cek stok, pengiriman, isi bensin, hingga penutupan shift.', 'Simulation', TRUE, 8, 45, TRUE),
  ('33333333-3333-3333-3333-333333333309', 9, 'final-assessment', 'FINAL ASSESSMENT', 'Ujian Akhir Kelulusan Onboarding', 'Ujian komprehensif mencakup seluruh materi: profil, produk, SOP Shift 1 & 2, CS, stok, bensin, dan laporan harian.', 'Assessment', TRUE, 9, 40, TRUE)
ON CONFLICT (module_number) DO NOTHING;

-- SOP Documents
INSERT INTO public.sop_documents (id, title, shift_label, version, effective_date, is_ramadhan_sop, is_active, is_archived, file_url, summary) VALUES
  ('44444444-4444-4444-4444-444444444401', 'SOP KERJA SALES DELIVERY BETA ICE BULAN RAMADHAN (Shift 1 & Shift 2)', 'Umum', 'v1.0 - Ramadhan', '2026-03-01', TRUE, TRUE, FALSE, '/assets/docs/SOP_KERJA_SALES_DELIVERY_BETA_ICE.pdf', 'Dokumen resmi SOP Kerja Sales Delivery Beta Ice Tube untuk Shift 1 (07.00–15.30 WIB) dan Shift 2 (13.30–22.00 WIB), termasuk operasional armada, bensin Pertalite Rp21.000/Rp26.000, standar penampilan, dan prinsip kerja.')
ON CONFLICT (id) DO NOTHING;

-- Announcements
INSERT INTO public.announcements (id, title, content, priority, is_published) VALUES
  ('55555555-5555-5555-5555-555555555501', 'SOP Bulan Ramadhan Aktif', 'Seluruh karyawan baru Sales Delivery wajib mempelajari SOP Kerja Sales Delivery Beta Ice Bulan Ramadhan (Shift 1: 07.00–15.30 WIB, Shift 2: 13.30–22.00 WIB) pada Modul 04.', 'important', TRUE),
  ('55555555-5555-5555-5555-555555555502', 'Ketentuan Nota & Foto Bar Bensin', 'Setiap pengisian bensin Pertalite (Rp21.000 atau Rp26.000) di SPBU resmi wajib melampirkan foto bar bensin sebelum, sesudah, dan foto nota dengan plat/kilometer kendaraan.', 'info', TRUE)
ON CONFLICT (id) DO NOTHING;
