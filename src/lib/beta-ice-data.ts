import type { QuizQuestion, SimulationItem } from "./types";

export const COMPANY_PROFILE = {
  unitName: "Beta Ice Tube (Cabang UNNES)",
  operationalYear: 2022,
  address:
    "Jl. Kolonel HR Hadijanto No. 19, Sekaran, Kec. Gunungpati, Kota Semarang, Jawa Tengah 50229",
  coverage: ["Sekaran", "Banaran", "Patemon", "Kalisegoro", "Wilayah sekitarnya"],
  network: ["UNNES", "Sampangan", "Cepu"],
  mission:
    "Menyediakan pasokan es kristal yang higienis, tepat jumlah, dan tepat waktu guna mendukung kelangsungan usaha kuliner dan minuman di sekitar kawasan kampus.",
  overview:
    "Beta Ice Tube merupakan unit usaha yang bergerak di bidang distribusi dan suplai es batu kristal (ice tube) serta penyediaan perlengkapan pendingin pendukung yang mulai beroperasi sejak tahun 2022. Beta Ice Tube memiliki jaringan operasional di beberapa titik, termasuk UNNES, Sampangan, dan Cepu.",
  unnesFocus:
    "Cabang Beta Ice Tube UNNES secara spesifik berfokus melayani kebutuhan pasokan es harian di kawasan lingkar kampus Universitas Negeri Semarang (Sekaran, Banaran, Patemon, Kalisegoro, dan sekitarnya).",
  targetMarket: [
    "Coffee shop",
    "Kedai es teh jumbo",
    "Warung makan",
    "Angkringan",
    "Kantin kampus",
    "Tenant bazar",
    "Penyelenggara event",
  ],
  operationalStructure: [
    {
      role: "Admin Pemesanan / Depo",
      desc: "Menerima order masuk, mengatur alur pemesanan, dan memverifikasi laporan operasional depo.",
    },
    {
      role: "Sales Delivery Shift 1",
      desc: "Bertugas pagi hingga sore (07.00–15.30 WIB) menyiapkan stok, mengirim pesanan, melayani customer, dan melaporkan shift.",
    },
    {
      role: "Sales Delivery Shift 2",
      desc: "Bertugas siang hingga malam (13.30–22.00 WIB) membantu bongkaran, mengirim pesanan sore–malam, dan menyiapkan stok esok hari.",
    },
  ],
  learningObjectives: [
    "Siapa Beta Ice Tube.",
    "Sejak kapan Beta Ice beroperasi (2022).",
    "Apa produk yang dijual.",
    "Siapa pelanggan utama.",
    "Di mana wilayah distribusi.",
    "Di mana lokasi depo.",
    "Apa fungsi Sales Delivery dalam operasional perusahaan.",
  ],
};

export const PRODUCT_CATALOG = [
  {
    id: "es-kristal-reguler",
    name: "Es Kristal Reguler",
    variants: ["Kemasan 5 kg", "Kemasan 10 kg", "Kemasan 20 kg"],
    image: "/assets/images/ice-collection.png",
    description:
      "Es batu kristal berbentuk tabung (ice tube) higienis untuk kebutuhan minuman harian di coffee shop, kedai es teh jumbo, warung makan, angkringan, dan kantin kampus.",
    qualityStandard: [
      "Kondisi es padat, tidak kempes/mencair berlebih.",
      "Kemasan plastik utuh, bersih, dan terikat rapi.",
      "Disimpan di box depo tertutup dan ditata rapi sebelum dikirim.",
    ],
  },
  {
    id: "es-kristal-kecil",
    name: "Es Kristal Kecil / Halus",
    variants: ["Kemasan sesuai ketersediaan depo"],
    image: "/assets/images/product-ice-1.jpg",
    description:
      "Varian es kristal berukuran lebih kecil/halus untuk kebutuhan minuman yang membutuhkan pendinginan cepat atau penyajian gelas khusus.",
    qualityStandard: [
      "Pastikan tidak menggumpal keras atau kempes.",
      "Segera lakukan repack apabila ikatan/kemasan longgar atau es kempes.",
    ],
  },
  {
    id: "es-serut-kristal",
    name: "Es Serut Kristal",
    variants: ["Siap pakai untuk outlet kuliner/minuman"],
    image: "/assets/images/product-ice-2.jpg",
    description:
      "Es kristal yang diserut untuk kebutuhan minuman tertentu, dessert, atau tenant kuliner.",
    qualityStandard: [
      "Jaga suhu tetap dingin selama perjalanan pengiriman.",
      "Pisahkan dari barang yang dapat merusak kemasan.",
    ],
  },
  {
    id: "cooler-box",
    name: "Penyewaan Cooler Box",
    variants: ["Untuk Tenant Bazar & Penyelenggara Event"],
    image: "/assets/images/delivery-hero.png",
    description:
      "Layanan penyewaan cooler box guna menjaga suhu es tetap awet di lokasi tenant bazar dan penyelenggara event.",
    qualityStandard: [
      "Pastikan kondisi fisik cooler box bersih, tutup rapat, dan tidak bocor.",
      "Catat serah terima cooler box pada keterangan order.",
    ],
  },
];

export const JOB_DESCRIPTION_TASKS = [
  "Melakukan absensi tepat waktu menggunakan fingerprint di depo Beta Ice.",
  "Mengecek stok es di depo sebelum dan sesudah pengiriman.",
  "Menyiapkan armada pengiriman (memanaskan armada & cek kesiapan).",
  "Menyiapkan produk es kristal yang baik, tidak kempes, dan kemasan rapi.",
  "Menerima dan memproses pesanan sesuai daftar order.",
  "Mengirim pesanan ke outlet atau customer tepat waktu dan hati-hati.",
  "Melayani customer secara ramah, sopan, dan profesional.",
  "Menjaga kualitas es selama proses penyimpanan dan pengiriman.",
  "Mengelola pembayaran customer (lunas maupun mencatat yang belum lunas).",
  "Membuat laporan operasional (penjualan, stok, bongkaran, kas, bensin).",
  "Mengelola stok akhir dan melakukan repack jika ada es kempes.",
  "Membersihkan dan merapikan depo serta serah terima informasi ke shift berikutnya.",
];

export const OFFICIAL_SOP = {
  documentTitle: "SOP KERJA SALES DELIVERY BETA ICE BULAN RAMADHAN",
  version: "v1.0 (Edisi Bulan Ramadhan)",
  pdfUrl: "/assets/docs/SOP_KERJA_SALES_DELIVERY_BETA_ICE.pdf",
  shift1: {
    title: "SOP KERJA SALES DELIVERY SHIFT 1",
    hours: "07.00 – 15.30 WIB",
    sections: [
      {
        name: "Absensi",
        items: [
          "Melakukan absensi pada pukul 07.00 WIB menggunakan fingerprint di depo Beta Ice.",
        ],
      },
      {
        name: "Persiapan Pengiriman",
        items: [
          "Mengecek stok es di depo sebelum pengiriman dimulai.",
          "Memastikan kondisi es baik, tidak kempes, dan kemasan rapi.",
          "Memanaskan armada sebelum digunakan.",
          "Persiapkan tali untuk repack.",
        ],
      },
      {
        name: "Pengiriman Pesanan",
        items: [
          "Melakukan pengiriman pesanan ke outlet atau customer sesuai daftar order.",
          "Menjaga kualitas es selama proses pengiriman.",
          "Berhati-hati dalam berkendara dan mematuhi aturan lalu lintas.",
          "Memberikan pelayanan yang ramah, sopan, dan profesional kepada customer.",
        ],
      },
      {
        name: "Pelayanan Customer",
        items: [
          "Membalas chat order customer jika ada pesanan masuk.",
          "Memberikan informasi yang jelas kepada customer.",
          "Menjaga sikap ramah agar customer merasa nyaman dan puas.",
        ],
      },
      {
        name: "Batas Waktu Pengiriman",
        items: [
          "Pengiriman terakhir maksimal pukul 15.00 WIB.",
          "Order yang masuk setelah jam tersebut akan diproses oleh shift berikutnya.",
        ],
      },
      {
        name: "Tugas Setelah Pengiriman",
        items: [
          "Kembali ke depo.",
          "Mengecek kondisi stok es.",
          "Memastikan tidak ada es yang kempes.",
          "Jika ada es kempes wajib melakukan repack es.",
          "Menyusun es dengan rapi di box depo.",
        ],
      },
      {
        name: "Laporan Operasional",
        items: [
          "Menghitung stok akhir es di depo.",
          "Membuat laporan hasil penjualan.",
          "Menginput laporan penjualan ke spreadsheet penjualan Beta Ice.",
          "Membuat laporan bongkaran es.",
          "Membuat laporan customer yang sudah bayar.",
          "Membuat laporan customer yang belum bayar.",
        ],
      },
      {
        name: "Penutupan Shift",
        items: [
          "Memastikan depo dalam kondisi rapi.",
          "Menginformasikan kondisi stok kepada shift berikutnya.",
          "Membersihkan lingkungan depo dan foto before-after serta kirim ke grup.",
        ],
      },
    ],
  },
  shift2: {
    title: "SOP KERJA SALES DELIVERY SHIFT 2",
    hours: "13.30 – 22.00 WIB",
    sections: [
      {
        name: "Absensi",
        items: [
          "Melakukan absensi pada pukul 13.30 WIB menggunakan fingerprint di depo Beta Ice.",
        ],
      },
      {
        name: "Persiapan Pengiriman (13.30 – 15.00 WIB)",
        items: [
          "Membantu bongkaran es Beta Ice yang datang ke depo.",
          "Melakukan repack es yang kempes agar kualitas tetap terjaga.",
          "Menyiapkan stok es untuk pengiriman sore hingga malam.",
          "Menata es dengan rapi di box depo agar mudah diambil saat pengiriman.",
          "Mengecek kesiapan armada pengiriman.",
        ],
      },
      {
        name: "Pengiriman Pesanan",
        items: [
          "Melakukan pengiriman pesanan ke outlet atau customer sesuai daftar order.",
          "Menjaga kualitas es selama proses pengiriman.",
          "Berhati-hati dalam berkendara dan mematuhi aturan lalu lintas.",
          "Memberikan pelayanan yang ramah, sopan, dan profesional kepada customer.",
        ],
      },
      {
        name: "Pelayanan Customer",
        items: [
          "Membalas chat order customer jika ada pesanan masuk.",
          "Memberikan informasi yang jelas kepada customer.",
          "Menjaga sikap ramah agar customer merasa nyaman dan puas.",
        ],
      },
      {
        name: "Batas Waktu Pengiriman",
        items: [
          "Pengiriman terakhir maksimal pukul 21.00 WIB.",
        ],
      },
      {
        name: "Tugas Setelah Pengiriman (21.00 – 22.00 WIB)",
        items: [
          "Memastikan tidak ada es yang perlu direpack.",
          "Jika ada es kempes wajib melakukan repack.",
          "Menyiapkan stok es untuk pengiriman Shift 1 keesokan hari.",
          "Menyusun es dengan rapi di box depo.",
        ],
      },
      {
        name: "Laporan Operasional",
        items: [
          "Menghitung stok akhir es di depo.",
          "Membuat laporan hasil penjualan.",
          "Menginput laporan penjualan ke spreadsheet penjualan Beta Ice.",
          "Membuat laporan bongkaran es.",
          "Membuat laporan customer yang sudah bayar.",
          "Membuat laporan customer yang belum bayar.",
        ],
      },
      {
        name: "Penutupan Shift",
        items: [
          "Memastikan depo dalam kondisi rapi.",
          "Menginformasikan kondisi stok kepada shift berikutnya.",
          "Membersihkan lingkungan depo dan foto before-after serta kirim ke grup.",
        ],
      },
    ],
  },
  fuelRules: {
    ketentuan: [
      "Mengisi bensin dengan nominal Rp21.000 atau Rp26.000.",
      "Jika bensin kurang, wajib mengisi di SPBU resmi.",
      "Jenis bensin yang digunakan adalah Pertalite.",
    ],
    darurat: [
      "Jika dalam kondisi urgent diperbolehkan menggunakan Pertamax.",
      "Wajib melaporkan kepada manager jika menggunakan Pertamax.",
    ],
    nota: [
      "Setiap pengisian bensin wajib meminta nota dari SPBU.",
      "Nota harus mencantumkan: Plat kendaraan, atau Kilometer kendaraan.",
    ],
    laporan: [
      "Foto bar bensin sebelum pengisian.",
      "Foto bar bensin setelah pengisian.",
      "Foto nota pembelian bensin.",
    ],
  },
  appearanceStandards: [
    "Menggunakan seragam Beta Ice.",
    "Menggunakan celana panjang.",
    "Menggunakan sepatu kerja.",
    "Menjaga kebersihan dan keamanan area pabrik/depo.",
  ],
  teamwork: [
    "Menjaga komunikasi yang baik antar tim.",
    "Saling membantu dan saling back up ketika order ramai.",
    "Mengutamakan kerja tim untuk menjaga pelayanan.",
  ],
  workPrinciples: [
    "Cepat dalam pengiriman",
    "Ramah dalam pelayanan",
    "Hati-hati dalam berkendara",
    "Rapi dalam pengelolaan stok",
    "Kompak dalam kerja tim",
    "Bertanggung jawab dalam laporan operasional",
  ],
};

export const CUSTOMER_SERVICE_SCENARIOS = [
  {
    id: 1,
    title: "1. Customer Ingin Memesan Es",
    customerChat: "Halo kak, mau pesan es kristal 10 kg sebanyak 3 pack untuk kedai di Sekaran ya.",
    recommendedReply:
      "Siap kak! Pesanan Es Kristal 10 kg sebanyak 3 pack untuk area Sekaran kami catat ya. Boleh konfirmasi nama outlet/kedai dan patokan lokasinya? Armada Beta Ice segera meluncur antar dinginnya ❄️🚚",
    tips: "Konfirmasi varian, jumlah, nama outlet, dan alamat secara singkat dan ramah.",
  },
  {
    id: 2,
    title: "2. Customer Menanyakan Harga",
    customerChat: "Kak, es kristal yang 5 kg dan 10 kg harganya berapa ya?",
    recommendedReply:
      "Halo kak, terima kasih sudah menghubungi Beta Ice Tube! Untuk daftar harga terbaru sesuai kemasan (5 kg, 10 kg, 20 kg) atau harga langganan outlet, kami informasikan sesuai ketentuan cabang UNNES ya kak. Mau pesan untuk kebutuhan outlet atau event?",
    tips: "Berikan informasi jelas sesuai tarif resmi yang ditetapkan admin/cabang.",
  },
  {
    id: 3,
    title: "3. Customer Menanyakan Ketersediaan",
    customerChat: "Kak, stok es kristal kecil dan es serut hari ini ready?",
    recommendedReply:
      "Halo kak, stok kami cek terlebih dahulu di box depo ya. Untuk Es Kristal Reguler (5 kg, 10 kg, 20 kg) ready siap kirim. Jika butuh varian kecil/halus atau es serut, kami pastikan ketersediaannya sekarang agar pengiriman tetap tepat jumlah!",
    tips: "Selalu cek stok fisik di depo sebelum menjanjikan ketersediaan.",
  },
  {
    id: 4,
    title: "4. Customer Ingin Pengiriman Segera",
    customerChat: "Mas, es di kedai sudah habis nih, bisa kirim sekarang juga nggak?",
    recommendedReply:
      "Siap kak, kami prioritaskan rutenya! Selama masih dalam jam batas pengiriman (Shift 1 maks 15.00 WIB / Shift 2 maks 21.00 WIB), tim Beta Ice langsung meluncur membawa pesanan kakak. Mohon ditunggu ya kak ❄️🚚",
    tips: "Perhatikan batas waktu pengiriman (15.00 WIB untuk Shift 1, 21.00 WIB untuk Shift 2).",
  },
  {
    id: 5,
    title: "5. Customer Mengubah Jumlah Pesanan",
    customerChat: "Kak, maaf tadi pesen 2 pack, boleh tambah jadi 4 pack nggak sebelum berangkat?",
    recommendedReply:
      "Boleh kak, siap kami update pesanannya dari 2 pack menjadi 4 pack ya! Terima kasih konfirmasinya sebelum armada berangkat.",
    tips: "Segera perbarui catatan order dan pastikan stok yang dibawa armada sesuai.",
  },
  {
    id: 6,
    title: "6. Customer Komplain Keterlambatan",
    customerChat: "Mas kok es-nya belum sampai juga ya? Antrean minuman lagi ramai nih.",
    recommendedReply:
      "Mohon maaf atas keterlambatannya ya kak. Saat ini pengiriman sedang dalam antrean rute yang cukup padat. Armada kami sedang dalam perjalanan menuju lokasi kakak, kami usahakan tiba secepatnya dengan kondisi es tetap terjaga.",
    tips: "Minta maaf dengan tulus, jangan defensif, berikan kejelasan posisi armada.",
  },
  {
    id: 7,
    title: "7. Customer Belum Melakukan Pembayaran",
    customerChat: "Mas, kemarin yang tagihan belum lunas nanti dibayar bareng pengiriman hari ini ya.",
    recommendedReply:
      "Baik kak, terima kasih konfirmasinya. Untuk tagihan sebelumnya sebesar [nominal] akan kami bawa catatannya dan sekalian ditagihkan saat pengantaran hari ini ya kak. Terima kasih kerja samanya!",
    tips: "Catat di bagian 'BELUM LUNAS' saat terjadi, dan catat di 'TAGIH BL' saat sudah dibayar.",
  },
];

export const PRACTICAL_CHECKLIST_CRITERIA = [
  "Kehadiran dan kedisiplinan",
  "Penggunaan seragam",
  "Pengenalan produk",
  "Pengecekan stok",
  "Persiapan armada",
  "Persiapan pengiriman",
  "Pemahaman jalur distribusi",
  "Ketelitian pesanan",
  "Pelayanan customer",
  "Pengelolaan pembayaran",
  "Pencatatan stok",
  "Pengisian laporan",
  "Penutupan shift",
  "Kerja sama tim",
];

export const WORK_SIMULATIONS: SimulationItem[] = [
  {
    code: "SIM-A",
    title: "SIMULASI A — Persiapan Sebelum Bekerja",
    scenario:
      "Anda baru tiba di Depo Beta Ice UNNES untuk Shift 1 pada pukul 06.55 WIB. Anda melihat motor armada masih dingin dan ada beberapa kemasan es di box depo.",
    instruction: "Pilih urutan tindakan yang paling sesuai dengan SOP Shift 1.",
    maxScore: 100,
    steps: [
      {
        id: "a1",
        prompt: "Apa langkah pertama yang wajib dilakukan tepat pukul 07.00 WIB?",
        options: [
          {
            id: "opt1",
            label: "Langsung berangkat mengantar order tanpa absen",
            isCorrect: false,
            feedback: "Salah. Absensi fingerprint wajib dilakukan pukul 07.00 WIB.",
          },
          {
            id: "opt2",
            label: "Melakukan absensi menggunakan fingerprint di depo Beta Ice",
            isCorrect: true,
            feedback: "Benar! Absensi Shift 1 wajib dilakukan pukul 07.00 WIB via fingerprint.",
          },
          {
            id: "opt3",
            label: "Menunggu admin datang baru absen siang hari",
            isCorrect: false,
            feedback: "Salah. Keterlambatan absensi melanggar kedisiplinan SOP.",
          },
        ],
      },
      {
        id: "a2",
        prompt: "Setelah absen, apa persiapan yang harus dilakukan sebelum pengiriman?",
        options: [
          {
            id: "opt1",
            label: "Cek stok es, pastikan kondisi baik/tidak kempes, panaskan armada, siapkan tali repack",
            isCorrect: true,
            feedback: "Tepat sekali! Itu 4 poin Persiapan Pengiriman di SOP Shift 1.",
          },
          {
            id: "opt2",
            label: "Hanya memanaskan armada tanpa mengecek kondisi kemasan es",
            isCorrect: false,
            feedback: "Kurang tepat. Kondisi es harus dicek agar tidak mengirim es kempes.",
          },
        ],
      },
    ],
  },
  {
    code: "SIM-B",
    title: "SIMULASI B — Pengecekan Stok",
    scenario:
      "Saat mengecek box depo sebelum pengiriman, Anda menemukan 4 pack es kristal yang ikatannya longgar dan volumenya mulai kempes.",
    instruction: "Tentukan tindakan penanganan stok yang benar.",
    maxScore: 100,
    steps: [
      {
        id: "b1",
        prompt: "Bagaimana Anda menangani 4 pack es yang kempes tersebut?",
        options: [
          {
            id: "opt1",
            label: "Tetap kirim ke customer agar cepat habis",
            isCorrect: false,
            feedback: "Salah! Mengirim es kempes melanggar misi tepat jumlah dan standar kualitas.",
          },
          {
            id: "opt2",
            label: "Melakukan repack menggunakan tali yang disiapkan dan mencatat jumlah repack",
            isCorrect: true,
            feedback: "Benar! Es kempes wajib direpack dan dicatat di kolom REPACK pada laporan stok.",
          },
        ],
      },
    ],
  },
  {
    code: "SIM-C",
    title: "SIMULASI C — Menerima Pesanan Customer",
    scenario:
      "Pukul 14.50 WIB (Shift 1), masuk chat WhatsApp dari Kedai Es Teh Sekaran memesan 5 pack Es Kristal 10 kg. Lalu pukul 15.10 WIB masuk lagi order dari Angkringan Patemon.",
    instruction: "Tentukan cara memproses kedua order tersebut sesuai batas waktu pengiriman Shift 1.",
    maxScore: 100,
    steps: [
      {
        id: "c1",
        prompt: "Bagaimana penanganan order pukul 15.10 WIB pada Shift 1?",
        options: [
          {
            id: "opt1",
            label: "Diproses oleh Shift 2 karena melewati batas pengiriman Shift 1 (15.00 WIB)",
            isCorrect: true,
            feedback: "Benar! Batas pengiriman Shift 1 maksimal pukul 15.00 WIB.",
          },
          {
            id: "opt2",
            label: "Diabaikan saja tanpa menginformasikan ke Shift 2",
            isCorrect: false,
            feedback: "Salah. Order harus diteruskan dan diinformasikan kepada shift berikutnya.",
          },
        ],
      },
    ],
  },
  {
    code: "SIM-D",
    title: "SIMULASI D — Persiapan dan Pengiriman",
    scenario:
      "Anda membawa 12 pack Es Kristal 10 kg menuju 4 outlet di kawasan Banaran dan Kalisegoro.",
    instruction: "Pilih sikap berkendara dan penanganan produk selama perjalanan.",
    maxScore: 100,
    steps: [
      {
        id: "d1",
        prompt: "Apa prioritas utama selama pengiriman di jalan?",
        options: [
          {
            id: "opt1",
            label: "Berhati-hati dalam berkendara, mematuhi lalu lintas, dan menjaga kualitas es",
            isCorrect: true,
            feedback: "Tepat! Keselamatan berkendara dan kualitas es adalah prinsip kerja utama.",
          },
          {
            id: "opt2",
            label: "Mengebut menerobos lampu merah agar cepat sampai",
            isCorrect: false,
            feedback: "Salah. SOP mewajibkan berhati-hati dan mematuhi aturan lalu lintas.",
          },
        ],
      },
    ],
  },
  {
    code: "SIM-E",
    title: "SIMULASI E — Pelayanan Customer",
    scenario:
      "Sesampainya di Coffee Shop, pemilik outlet komplain karena pengiriman agak terlambat 15 menit akibat jalanan macet.",
    instruction: "Pilih respons pelayanan yang profesional.",
    maxScore: 100,
    steps: [
      {
        id: "e1",
        prompt: "Bagaimana Anda merespons keluhan pemilik outlet?",
        options: [
          {
            id: "opt1",
            label: "Menyapa ramah, meminta maaf atas keterlambatan, dan menyerahkan es dalam kondisi rapi",
            isCorrect: true,
            feedback: "Benar! Pelayanan ramah, sopan, dan profesional menjaga kepuasan pelanggan.",
          },
          {
            id: "opt2",
            label: "Menyalahkan macet dengan nada ketus lalu langsung pergi",
            isCorrect: false,
            feedback: "Salah. Sikap tidak ramah merusak citra Beta Ice Tube.",
          },
        ],
      },
    ],
  },
  {
    code: "SIM-F",
    title: "SIMULASI F — Pengisian Bensin & Dokumentasi Nota",
    scenario:
      "Indikator bensin armada sudah menipis saat rute pengantaran di Sampangan. Anda berhenti di SPBU resmi.",
    instruction: "Pilih prosedur pengisian bensin dan dokumentasi yang sesuai SOP.",
    maxScore: 100,
    steps: [
      {
        id: "f1",
        prompt: "Jenis bensin dan nominal standar yang wajib diisi adalah:",
        options: [
          {
            id: "opt1",
            label: "Pertalite nominal Rp21.000 atau Rp26.000 (Pertamax hanya jika urgent & lapor manager)",
            isCorrect: true,
            feedback: "Benar! Sesuai ketentuan SOP Operasional Armada dan Bensin.",
          },
          {
            id: "opt2",
            label: "Pertamax Turbo Rp50.000 tanpa perlu lapor",
            isCorrect: false,
            feedback: "Salah. Nominal standar adalah Rp21.000 atau Rp26.000 dengan Pertalite.",
          },
        ],
      },
      {
        id: "f2",
        prompt: "Bukti foto apa saja yang wajib dikirim/dilampirkan?",
        options: [
          {
            id: "opt1",
            label: "Foto bar bensin sebelum, foto bar bensin setelah, dan foto nota SPBU (ada plat/km)",
            isCorrect: true,
            feedback: "Sempurna! Ketiga dokumentasi tersebut wajib ada di laporan bensin.",
          },
          {
            id: "opt2",
            label: "Cukup foto motor di depan SPBU saja",
            isCorrect: false,
            feedback: "Salah. Bar bensin sebelum-sesudah dan nota SPBU wajib difoto.",
          },
        ],
      },
    ],
  },
  {
    code: "SIM-G",
    title: "SIMULASI G — Penghitungan Stok Akhir",
    scenario:
      "Data stok Shift 2: Sisa Stok Sebelumnya = 153, Es Bagus = 0, Beta Ice Tube = 0, Bintang = 0, Ungaran = 0, Event = 0, Oper Stok = 0, Sisa Stok Akhir = 66, Repack = 7.",
    instruction: "Hitung Omset QTY berdasarkan rumus resmi workbook.",
    maxScore: 100,
    steps: [
      {
        id: "g1",
        prompt: "Berapa Omset QTY berdasarkan rumus: OMSET = STOK AWAL - STOK AKHIR - REPACK?",
        options: [
          {
            id: "opt1",
            label: "80 pack (153 - 66 - 7)",
            isCorrect: true,
            feedback: "Benar! 153 - 66 - 7 = 80 pack, cocok dengan total QTY penjualan di workbook!",
          },
          {
            id: "opt2",
            label: "87 pack (153 - 66)",
            isCorrect: false,
            feedback: "Salah. Anda lupa mengurangi jumlah Repack (7).",
          },
        ],
      },
    ],
  },
  {
    code: "SIM-H",
    title: "SIMULASI H — Pengisian Laporan Penjualan",
    scenario:
      "Outlet SHOWROOM membeli 7 pack dengan harga Rp10.000/pack, dan DJAYANTI membeli 1 pack dengan harga Rp9.000/pack.",
    instruction: "Hitung total penjualan kedua outlet tersebut.",
    maxScore: 100,
    steps: [
      {
        id: "h1",
        prompt: "Berapa total rupiah penjualan dari kedua outlet tersebut?",
        options: [
          {
            id: "opt1",
            label: "Rp79.000 (Rp70.000 + Rp9.000)",
            isCorrect: true,
            feedback: "Benar! Total = (7 × 10.000) + (1 × 9.000) = Rp79.000.",
          },
          {
            id: "opt2",
            label: "Rp80.000",
            isCorrect: false,
            feedback: "Salah. Perhatikan harga per pack masing-masing outlet berbeda.",
          },
        ],
      },
    ],
  },
  {
    code: "SIM-I",
    title: "SIMULASI I — Pengisian Laporan Stok",
    scenario:
      "Di awal shift terdapat Sisa Stok Sebelumnya 100 pack, lalu datang bongkaran Beta Ice Tube 50 pack, dan Oper Stok 10 pack.",
    instruction: "Hitung Total Stok Awal sesuai rumus sel C76 workbook.",
    maxScore: 100,
    steps: [
      {
        id: "i1",
        prompt: "Berapakah Total Stok Awal?",
        options: [
          {
            id: "opt1",
            label: "160 pack (100 + 50 + 10)",
            isCorrect: true,
            feedback: "Benar! Total Stok Awal = Sisa Sebelumnya + seluruh stok masuk.",
          },
          {
            id: "opt2",
            label: "150 pack",
            isCorrect: false,
            feedback: "Salah. Oper Stok 10 pack juga termasuk penambah Total Stok Awal.",
          },
        ],
      },
    ],
  },
  {
    code: "SIM-J",
    title: "SIMULASI J — Pengisian Laporan Kas",
    scenario:
      "Omset hari ini Rp735.000. Ada Tagih BL masuk Rp87.000 (Djayanti Rp27.000 + Teh Semar Rp60.000). Customer Belum Lunas Rp56.000 (Raya Adam) dan Bensin Rp26.000.",
    instruction: "Hitung Cash Real yang harus disetorkan.",
    maxScore: 100,
    steps: [
      {
        id: "j1",
        prompt: "Berapakah Cash Real (Total Debet - Total Kredit)?",
        options: [
          {
            id: "opt1",
            label: "Rp740.000 (Debet Rp822.000 - Kredit Rp82.000)",
            isCorrect: true,
            feedback: "Benar! Debet = 735.000 + 87.000 = 822.000; Kredit = 56.000 + 26.000 = 82.000; Cash Real = 740.000.",
          },
          {
            id: "opt2",
            label: "Rp653.000",
            isCorrect: false,
            feedback: "Salah. Tagih BL menambah Debet, bukan mengurangi.",
          },
        ],
      },
    ],
  },
  {
    code: "SIM-K",
    title: "SIMULASI K — Penutupan Shift",
    scenario:
      "Waktu menunjukkan pukul 21.45 WIB (Shift 2). Semua pengiriman dan laporan sudah selesai diinput.",
    instruction: "Pilih rangkaian tugas Penutupan Shift yang benar sebelum pulang.",
    maxScore: 100,
    steps: [
      {
        id: "k1",
        prompt: "Apa yang wajib dilakukan saat Penutupan Shift?",
        options: [
          {
            id: "opt1",
            label: "Merapikan depo, membersihkan lingkungan, foto before-after & kirim ke grup, infokan stok ke shift berikutnya",
            isCorrect: true,
            feedback: "Tepat! Penutupan shift harus rapi, bersih, terdokumentasi foto before-after, dan ada serah terima stok.",
          },
          {
            id: "opt2",
            label: "Langsung pulang karena laporan sudah dikirim",
            isCorrect: false,
            feedback: "Salah. Kebersihan depo, foto before-after, dan info stok ke shift berikutnya wajib dilakukan.",
          },
        ],
      },
    ],
  },
];

export const DEFAULT_QUIZZES: Record<
  string,
  {
    id: string;
    title: string;
    description: string;
    isFinalAssessment: boolean;
    passingGrade: number;
    durationMinutes: number;
    maxAttempts: number;
    questions: QuizQuestion[];
  }
> = {
  "quiz-mod-1": {
    id: "quiz-mod-1",
    title: "Quiz Modul 01 — Welcome to Beta Ice Tube",
    description: "Uji pemahaman tentang profil, lokasi depo, jaringan, produk, dan target pasar Beta Ice Tube.",
    isFinalAssessment: false,
    passingGrade: 75,
    durationMinutes: 15,
    maxAttempts: 5,
    questions: [
      {
        id: "q1-1",
        questionType: "multiple_choice",
        questionText: "Sejak tahun berapakah Beta Ice Tube mulai beroperasi?",
        options: ["2020", "2021", "2022", "2024"],
        correctAnswer: "2022",
        explanation: "Beta Ice Tube mulai beroperasi sejak tahun 2022.",
        points: 20,
      },
      {
        id: "q1-2",
        questionType: "multiple_choice",
        questionText: "Di manakah alamat Depo Beta Ice Tube (Cabang UNNES)?",
        options: [
          "Jl. Kolonel HR Hadijanto No. 19, Sekaran, Kec. Gunungpati, Kota Semarang",
          "Jl. Pemuda No. 10, Semarang Tengah",
          "Jl. Menoreh Raya No. 5, Sampangan",
          "Jl. Pandanaran No. 22, Semarang",
        ],
        correctAnswer: "Jl. Kolonel HR Hadijanto No. 19, Sekaran, Kec. Gunungpati, Kota Semarang",
        explanation: "Alamat resmi depo UNNES berada di Jl. Kolonel HR Hadijanto No. 19, Sekaran, Kec. Gunungpati, Kota Semarang 50229.",
        points: 20,
      },
      {
        id: "q1-3",
        questionType: "multiple_choice",
        questionText: "Manakah yang BUKAN termasuk jaringan operasional Beta Ice Tube?",
        options: ["UNNES", "Sampangan", "Cepu", "Surabaya"],
        correctAnswer: "Surabaya",
        explanation: "Jaringan operasional Beta Ice Tube adalah UNNES, Sampangan, dan Cepu.",
        points: 20,
      },
      {
        id: "q1-4",
        questionType: "multiple_choice",
        questionText: "Kemasan Es Kristal Reguler yang tersedia di Beta Ice Tube adalah:",
        options: ["2 kg, 5 kg, 10 kg", "5 kg, 10 kg, 20 kg", "10 kg, 15 kg, 25 kg", "1 kg, 3 kg, 5 kg"],
        correctAnswer: "5 kg, 10 kg, 20 kg",
        explanation: "Es Kristal Reguler tersedia dalam kemasan 5 kg, 10 kg, dan 20 kg.",
        points: 20,
      },
      {
        id: "q1-5",
        questionType: "true_false",
        questionText: "Beta Ice Tube juga menyediakan layanan penyewaan Cooler Box untuk tenant bazar dan penyelenggara event.",
        options: ["Benar", "Salah"],
        correctAnswer: "Benar",
        explanation: "Benar, penyewaan Cooler Box merupakan salah satu layanan resmi Beta Ice Tube.",
        points: 20,
      },
    ],
  },
  "final-assessment": {
    id: "final-assessment",
    title: "MODULE 09 — FINAL ASSESSMENT ONBOARDING",
    description:
      "Ujian akhir komprehensif mencakup Company Profile, Product Knowledge, Job Description, SOP Shift 1 & 2, Customer Service, Stock Management, Bensin, dan Laporan Harian.",
    isFinalAssessment: true,
    passingGrade: 80,
    durationMinutes: 40,
    maxAttempts: 3,
    questions: [
      {
        id: "fa-1",
        questionType: "multiple_choice",
        questionText: "Jam kerja resmi dan batas pengiriman terakhir untuk Sales Delivery Shift 1 adalah:",
        options: [
          "Jam kerja 07.00–15.30 WIB, batas kirim 15.00 WIB",
          "Jam kerja 08.00–16.00 WIB, batas kirim 15.30 WIB",
          "Jam kerja 13.30–22.00 WIB, batas kirim 21.00 WIB",
          "Jam kerja 07.00–14.00 WIB, batas kirim 13.30 WIB",
        ],
        correctAnswer: "Jam kerja 07.00–15.30 WIB, batas kirim 15.00 WIB",
        explanation: "Sesuai SOP Shift 1: jam kerja 07.00–15.30 WIB dengan pengiriman terakhir maksimal pukul 15.00 WIB.",
        points: 10,
      },
      {
        id: "fa-2",
        questionType: "multiple_choice",
        questionText: "Jam kerja resmi dan batas pengiriman terakhir untuk Sales Delivery Shift 2 adalah:",
        options: [
          "Jam kerja 13.30–22.00 WIB, batas kirim 21.00 WIB",
          "Jam kerja 14.00–22.30 WIB, batas kirim 21.30 WIB",
          "Jam kerja 13.00–21.00 WIB, batas kirim 20.30 WIB",
          "Jam kerja 15.00–23.00 WIB, batas kirim 22.00 WIB",
        ],
        correctAnswer: "Jam kerja 13.30–22.00 WIB, batas kirim 21.00 WIB",
        explanation: "Sesuai SOP Shift 2: jam kerja 13.30–22.00 WIB dengan pengiriman terakhir maksimal pukul 21.00 WIB.",
        points: 10,
      },
      {
        id: "fa-3",
        questionType: "multiple_choice",
        questionText: "Berapakah nominal pengisian bensin standar yang diatur dalam SOP Operasional Armada?",
        options: ["Rp15.000 atau Rp20.000", "Rp21.000 atau Rp26.000", "Rp25.000 atau Rp30.000", "Bebas sesuai kebutuhan"],
        correctAnswer: "Rp21.000 atau Rp26.000",
        explanation: "Ketentuan bensin SOP: mengisi Pertalite dengan nominal Rp21.000 atau Rp26.000 di SPBU resmi.",
        points: 10,
      },
      {
        id: "fa-4",
        questionType: "true_false",
        questionText: "Dalam kondisi darurat (urgent), Sales Delivery boleh menggunakan Pertamax tanpa perlu melapor kepada manager.",
        options: ["Benar", "Salah"],
        correctAnswer: "Salah",
        explanation: "Salah. Jika menggunakan Pertamax dalam kondisi urgent, wajib melaporkan kepada manager.",
        points: 10,
      },
      {
        id: "fa-5",
        questionType: "multiple_choice",
        questionText: "Apa yang wajib dicantumkan pada nota pembelian bensin dari SPBU?",
        options: [
          "Nama kasir SPBU",
          "Plat kendaraan atau Kilometer kendaraan",
          "Nomor telepon sales",
          "Jam makan siang",
        ],
        correctAnswer: "Plat kendaraan atau Kilometer kendaraan",
        explanation: "Nota SPBU wajib mencantumkan plat kendaraan atau kilometer kendaraan.",
        points: 10,
      },
      {
        id: "fa-6",
        questionType: "calculation",
        questionText: "Jika Total Stok Awal = 153, Sisa Stok Akhir = 66, dan Repack = 7, berapakah Omset QTY menurut rumus workbook?",
        options: ["80", "87", "94", "73"],
        correctAnswer: "80",
        explanation: "OMSET = STOK AWAL - STOK AKHIR - REPACK = 153 - 66 - 7 = 80.",
        points: 15,
      },
      {
        id: "fa-7",
        questionType: "calculation",
        questionText: "Omset Rp500.000, Tagih BL Rp50.000, Belum Lunas Rp40.000, Bensin Rp21.000. Berapakah Cash Real?",
        options: ["Rp489.000", "Rp550.000", "Rp439.000", "Rp511.000"],
        correctAnswer: "Rp489.000",
        explanation: "Total Debet = 500.000 + 50.000 = 550.000. Total Kredit = 40.000 + 21.000 = 61.000. Cash Real = 550.000 - 61.000 = Rp489.000.",
        points: 15,
      },
      {
        id: "fa-8",
        questionType: "case_study",
        questionText: "Anda menemukan 3 pack es kempes saat kembali ke depo setelah pengiriman. Apa tindakan wajib sesuai SOP?",
        options: [
          "Membiarkannya di box depo untuk besok",
          "Melakukan repack es dan menyusunnya rapi di box depo",
          "Membuang seluruh es tersebut",
          "Menjualnya dengan harga diskon tanpa izin",
        ],
        correctAnswer: "Melakukan repack es dan menyusunnya rapi di box depo",
        explanation: "Sesuai SOP Setelah Pengiriman: jika ada es kempes wajib melakukan repack dan menyusun es dengan rapi di box depo.",
        points: 10,
      },
      {
        id: "fa-9",
        questionType: "situational",
        questionText: "Manakah yang merupakan bagian wajib dari Penutupan Shift di SOP?",
        options: [
          "Membersihkan lingkungan depo, foto before-after kirim ke grup, dan infokan kondisi stok ke shift berikutnya",
          "Membawa pulang sisa tali repack",
          "Menghapus daftar order hari ini",
          "Mematikan mesin pendingin depo",
        ],
        correctAnswer: "Membersihkan lingkungan depo, foto before-after kirim ke grup, dan infokan kondisi stok ke shift berikutnya",
        explanation: "Penutupan Shift mewajibkan depo rapi, bersih, foto before-after dikirim ke grup, dan serah terima info stok ke shift berikutnya.",
        points: 10,
      },
    ],
  },
};
