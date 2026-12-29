/**
 * Data placeholder terpusat untuk identitas situs, proyek, produk, dan layanan.
 * Ganti bagian bertanda [...] sesuai data asli Anda, atau hubungkan ke Google Sheets di Tahap 4.
 */
export const SITE_CONFIG = {
  brandName: 'POPY INDRA WIRYANTO',
  waNumber: import.meta.env.VITE_WA_NUMBER || '[NOMOR]',
  waDisplay: '085853916021',
  email: '[EMAIL]',
  domain: 'https://portofolio-appscript.pages.dev/karya',
  tagline: 'Pembuat website dan aplikasi mobile untuk usaha Anda.',
  heroTitle: 'Website dan aplikasi mobile untuk usaha Anda',
  heroSubtitle:
    'Saya merancang dan membangunnya dari ide sampai siap dipakai. Tersedia juga produk digital siap pakai.',
};

export const MOCK_PROJECTS = [
  {
    id: 'prj-1',
    slug: 'proyek-web-1',
    title: '[Nama proyek 1]',
    type: 'Web',
    client: '[klien]',
    summary: 'Website untuk [klien]',
    problem:
      'Calon pelanggan kesulitan menemukan informasi layanan dan melakukan pemesanan secara online di luar jam kerja.',
    solution:
      'Merancang website profil usaha yang ringan dengan katalog layanan terstruktur dan tombol konsultasi langsung ke WhatsApp.',
    result:
      'Informasi layanan tersusun rapi dan pengunjung dapat menghubungi pemilik usaha dalam satu klik.',
    tech: ['React', 'Vite', 'Google Apps Script'],
    images: [],
    featured: true,
    active: true,
  },
  {
    id: 'prj-2',
    slug: 'proyek-mobile-2',
    title: '[Nama proyek 2]',
    type: 'Mobile',
    client: '[klien]',
    summary: 'Aplikasi mobile untuk [klien]',
    problem:
      'Pencatatan pesanan harian masih dilakukan manual di buku sehingga sering terjadi selisih stok.',
    solution:
      'Membangun aplikasi mobile sederhana untuk mencatat transaksi, memantau stok, dan mencetak ringkasan harian.',
    result:
      'Proses pencatatan lebih cepat dan pemilik usaha dapat memantau laporan harian langsung dari ponsel.',
    tech: ['Flutter', 'REST API', 'SQLite'],
    images: [],
    featured: true,
    active: true,
  },
  {
    id: 'prj-3',
    slug: 'proyek-sistem-3',
    title: '[Nama proyek 3]',
    type: 'Web',
    client: '[klien]',
    summary: 'Sistem internal untuk [klien]',
    problem:
      'Tim operasional kesulitan merekap data dari beberapa cabang yang dikirim melalui pesan terpisah.',
    solution:
      'Membuat dashboard web internal terpusat dengan form input tervalidasi dan penyimpanan ke Google Sheets.',
    result:
      'Seluruh data cabang terkumpul otomatis dalam satu spreadsheet yang mudah diaudit.',
    tech: ['React', 'Google Sheets', 'Apps Script'],
    images: [],
    featured: true,
    active: true,
  },
  {
    id: 'prj-4',
    slug: 'proyek-web-4',
    title: '[Nama proyek 4]',
    type: 'Web',
    client: '[klien]',
    summary: 'Halaman penawaran untuk [klien]',
    problem:
      'Usaha baru membutuhkan halaman penawaran yang cepat dibuka di jaringan seluler.',
    solution:
      'Membangun landing page statis yang responsif dengan fokus pada kejelasan penawaran dan form kontak.',
    result:
      'Halaman tampil rapi di layar ponsel maupun desktop dengan waktu muat singkat.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    images: [],
    featured: false,
    active: true,
  },
];

export const MOCK_PRODUCTS = [
  {
    id: 'prd-1',
    slug: 'produk-template-1',
    name: '[Nama produk 1]',
    category: 'Template',
    price: 0,
    summary: 'Template website profil usaha siap pakai yang ringan dan responsif.',
    description:
      'Template siap pakai untuk usaha kecil dan menengah yang ingin segera hadir secara online dengan tampilan bersih dan mudah disesuaikan.',
    includes: ['Kode sumber lengkap', 'Panduan instalasi', 'Konfigurasi deploy'],
    image: '',
    demo_url: '',
    featured: true,
    active: true,
  },
  {
    id: 'prd-2',
    slug: 'produk-source-code-2',
    name: '[Nama produk 2]',
    category: 'Source code',
    price: 0,
    summary: 'Source code aplikasi pencatatan order terhubung ke Google Sheets.',
    description:
      'Source code siap modifikasi untuk mencatat pesanan pelanggan dan menyimpannya langsung ke Google Sheets tanpa biaya server bulanan.',
    includes: ['Source code frontend & Apps Script', 'Template Google Sheets', 'Dokumentasi API'],
    image: '',
    demo_url: '',
    featured: true,
    active: true,
  },
  {
    id: 'prd-3',
    slug: 'produk-ebook-3',
    name: '[Nama produk 3]',
    category: 'E-book',
    price: 0,
    summary: 'Panduan praktis merancang aplikasi web ringan untuk usaha lokal.',
    description:
      'E-book berisi langkah terstruktur mulai dari merumuskan kebutuhan, memilih arsitektur sederhana, hingga merilis aplikasi ke produksi.',
    includes: ['File PDF siap baca', 'Checklist rilis aplikasi', 'Contoh struktur spesifikasi'],
    image: '',
    demo_url: '',
    featured: true,
    active: true,
  },
  {
    id: 'prd-4',
    slug: 'produk-template-4',
    name: '[Nama produk 4]',
    category: 'Template',
    price: 0,
    summary: 'Template katalog produk digital dengan integrasi WhatsApp.',
    description:
      'Dirancang untuk kreator dan pemilik produk digital yang ingin menampilkan katalog dan menerima pesanan langsung via WhatsApp.',
    includes: ['Kode sumber React + Vite', 'Komponen kartu produk', 'Panduan penyesuaian'],
    image: '',
    demo_url: '',
    featured: false,
    active: true,
  },
  {
    id: 'prd-5',
    slug: 'produk-source-code-5',
    name: '[Nama produk 5]',
    category: 'Source code',
    price: 0,
    summary: 'Starter kit aplikasi mobile dengan daftar produk dan form kontak.',
    description:
      'Kode dasar aplikasi mobile yang bersih, mudah dikembangkan, dan sudah dilengkapi pola navigasi standar.',
    includes: ['Proyek starter lengkap', 'Contoh integrasi API', 'Panduan build'],
    image: '',
    demo_url: '',
    featured: false,
    active: true,
  },
  {
    id: 'prd-6',
    slug: 'produk-ebook-6',
    name: '[Nama produk 6]',
    category: 'E-book',
    price: 0,
    summary: 'Catatan teknis menghubungkan React dengan Google Apps Script.',
    description:
      'Membahas trik menghindari masalah CORS, caching dengan CacheService, serta pengamanan form di Google Apps Script.',
    includes: ['E-book PDF', 'Contoh kode Code.gs', 'Checklist keamanan form'],
    image: '',
    demo_url: '',
    featured: false,
    active: true,
  },
];

export const SERVICES_DATA = {
  items: [
    {
      id: 'web',
      title: 'Pembuatan Website',
      summary:
        'Website profil usaha, halaman penawaran, katalog produk, hingga sistem internal berbasis web.',
      scope: [
        'Desain responsif untuk HP dan desktop',
        'Integrasi form ke Google Sheets atau WhatsApp',
        'Optimasi kecepatan dan struktur SEO dasar',
        'Bantuan deploy ke hosting dan domain Anda',
      ],
    },
    {
      id: 'mobile',
      title: 'Aplikasi Mobile',
      summary:
        'Aplikasi Android untuk kebutuhan operasional usaha, pencatatan transaksi, maupun layanan pelanggan.',
      scope: [
        'Alur layar yang sederhana dan mudah dipelajari tim',
        'Koneksi ke backend atau spreadsheet sesuai kebutuhan',
        'Pengujian di perangkat fisik sebelum rilis',
        'Panduan penggunaan dan serah terima kode',
      ],
    },
  ],
  workflow: [
    {
      step: '01',
      title: 'Diskusi kebutuhan',
      description: 'Menyamakan tujuan, fitur utama yang benar-benar diperlukan, dan target waktu.',
    },
    {
      step: '02',
      title: 'Rancangan & cakupan',
      description: 'Menyusun ringkasan halaman, alur kerja, serta estimasi biaya yang jelas sebelum mulai.',
    },
    {
      step: '03',
      title: 'Pembangunan bertahap',
      description: 'Mengerjakan fitur secara bertahap sambil memberi pratinjau agar mudah diperiksa.',
    },
    {
      step: '04',
      title: 'Uji & serah terima',
      description: 'Menguji di perangkat asli, merilis ke domain Anda, dan menyerahkan panduan pakai.',
    },
  ],
};
