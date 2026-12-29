# Spesifikasi website portofolio (vibe coding)

Versi 1 · 29 Desember 2026

## Cara memakai dokumen ini

Simpan dokumen ini sebagai `SPEC.md` di folder proyek, lalu minta AI membacanya sebelum menulis kode. Kerjakan satu tahap per sesi dan uji sebelum lanjut. Isi semua bagian berkurung siku, misalnya `[NAMA]`.

## 1. Aturan untuk AI

- Ikuti dokumen ini. Jika ada yang tidak jelas atau bertentangan, tanyakan dulu.
- Kerjakan hanya tahap yang diminta. Jangan menambah fitur atau library tanpa persetujuan.
- Jangan mengarang testimoni, statistik, klien, atau harga. Gunakan placeholder.
- Semua teks antarmuka berbahasa Indonesia yang lugas.
- Setelah selesai, sebutkan file yang diubah, cara mengujinya, dan hal yang belum diuji.
- Jangan menaruh rahasia (API key, ID spreadsheet) di kode frontend.

## 2. Gambaran proyek

**Pemilik:** \[NAMA\], pembuat website dan aplikasi mobile.

**Tujuan:** memamerkan karya, menawarkan jasa, dan menjual produk digital.

**Pengunjung:** pemilik usaha yang butuh aplikasi, dan pembeli produk digital.

**Ukuran berhasil:** pengunjung menghubungi lewat WhatsApp, mengirim form, atau memesan produk.

### Cakupan versi awal

| Masuk | Belum masuk |
| --- | --- |
| Beranda, portofolio, jasa, produk, kontak | Payment gateway |
| Pemesanan lewat WhatsApp | Akun dan login pengunjung |
| Form kontak tersimpan di Google Sheets | Pengiriman file otomatis |
| Data dikelola langsung di Google Sheets | Panel admin, blog, keranjang |

## 3. Halaman dan isi

| Rute | Halaman | Isi berurutan |
| --- | --- | --- |
| `/` | Beranda | Hero, karya pilihan (3), ringkasan jasa, produk unggulan (3), ajakan WhatsApp |
| `/karya` | Portofolio | Filter (Semua, Web, Mobile), grid proyek |
| `/karya/:slug` | Studi kasus | Masalah, solusi, hasil, teknologi, galeri, ajakan konsultasi |
| `/jasa` | Jasa | Website, aplikasi mobile, cakupan, alur kerja, form kebutuhan |
| `/produk` | Katalog | Filter kategori, pencarian, grid produk |
| `/produk/:slug` | Detail produk | Gambar, deskripsi, isi paket, harga, demo, tombol pesan |
| `/kontak` | Kontak | WhatsApp, email, form |
| `*` | Tidak ditemukan | Pesan singkat dan tautan ke beranda |

**Teks hero:** “Website dan aplikasi mobile untuk usaha Anda”. Teks pendukung: “Saya merancang dan membangunnya dari ide sampai siap dipakai. Tersedia juga produk digital siap pakai.” Tombol: “Diskusikan proyek” dan “Lihat produk”.

**Pesan WhatsApp produk:** “Halo \[NAMA\], saya ingin memesan {nama produk} seharga {harga}.” Gunakan `https://wa.me/[NOMOR]?text=` dengan teks yang di-encode.

## 4. Desain

Modern, bersih, dan tenang. Screenshot karya asli adalah visual utama. Acuan: mockup [beranda dan katalog](https://claude.ai/artifact/1pLHouVLoiNZGMq1vtAGmh). AI coding di luar Claude mungkin tidak bisa membuka tautan itu, jadi lampirkan screenshot-nya.

### Token

```css
:root {
  --teal: #0F766E;      /* tombol, tautan, status aktif */
  --teal-soft: #E6F2F0; /* latar pratinjau */
  --ink: #14213D;       /* judul, teks, blok gelap */
  --muted: #566074;     /* teks pendukung */
  --surface: #F2F4F7;
  --line: #E3E7EC;
  --bg: #FFFFFF;
  --radius-control: 8px;
  --radius-card: 12px;
}
```

| Elemen | Ketentuan |
| --- | --- |
| Font judul | Bricolage Grotesque 600/700 |
| Font isi | Source Sans 3 400/600, ukuran 17px |
| Ukuran judul | H1 52px (HP 36px), H2 32px, H3 21px |
| Lebar konten | Maksimal 1120px, padding samping 24px |
| Jarak antar bagian | 80px (HP 48px) |
| Grid | 3 kolom desktop, 2 tablet, 1 HP |
| Kartu | Garis 1px, tanpa bayangan |

### Hindari

- Gradasi sebagai hiasan, glassmorphism, emoji sebagai ikon.
- Animasi muncul di setiap bagian.
- Persentase “skill” dan klaim kosong seperti “solusi inovatif”.
- Warna aksen kedua.

## 5. Teknologi

- React dengan Vite (JavaScript), versi stabil terbaru.
- React Router untuk rute.
- CSS Modules dan variabel CSS, tanpa UI kit.
- Backend Google Apps Script sebagai Web App.
- Database Google Sheets, gambar di folder `public/` pada versi awal.
- Hosting Vercel, Netlify, atau Cloudflare Pages, dengan aturan rewrite semua rute ke `index.html`.

```
src/
  components/   Header, Footer, Button, ProjectCard, ProductCard, ContactForm
  pages/        Home, Works, WorkDetail, Services, Products, ProductDetail, Contact, NotFound
  lib/          api.js, format.js, whatsapp.js
  data/         mock.js
  styles/       tokens.css, global.css
apps-script/
  Code.gs
```

Variabel lingkungan: `VITE_API_URL` (URL Web App) dan `VITE_WA_NUMBER` (format 62...). Keduanya terlihat publik, jadi bukan tempat rahasia.

## 6. Data

Setiap sheet memakai baris pertama sebagai nama kolom.

| Sheet | Kolom |
| --- | --- |
| `products` | id, slug, name, category, price, summary, description, includes, image, demo\_url, featured, active |
| `projects` | id, slug, title, type, client, summary, problem, solution, result, tech, images, featured, active |
| `leads` | created\_at, name, contact, need, message, source |

- `price` berupa angka rupiah tanpa titik, ditampilkan dengan `Intl.NumberFormat('id-ID')`.
- `category`: Template, Source code, atau E-book. `type`: Web atau Mobile.
- `includes`, `tech`, `images` dipisah dengan `|`.
- Hanya baris dengan `active = TRUE` yang dikirim ke frontend.

## 7. Kontrak API

| Permintaan | Hasil |
| --- | --- |
| `GET ?action=products` | Daftar produk aktif |
| `GET ?action=projects` | Daftar proyek aktif |
| `POST` dengan `action: "lead"` | Menyimpan form kontak |

Bentuk respons selalu sama:

```json
{ "ok": true, "data": [] }
{ "ok": false, "error": "Nama wajib diisi" }
```

Catatan penting Apps Script:

- Kirim POST dengan header `Content-Type: text/plain;charset=utf-8` berisi string JSON, agar tidak memicu preflight CORS. Di server, baca `e.postData.contents`.
- Kode status HTTP tidak bisa diatur, jadi frontend memeriksa `ok`.
- Deploy sebagai Web App: dijalankan sebagai pemilik, akses untuk siapa saja.
- Setiap perubahan kode perlu versi deployment baru. Perbarui deployment yang ada agar URL tetap.
- ID spreadsheet disimpan di Script Properties.
- Cache daftar produk dan proyek dengan `CacheService` selama 5 menit.
- Gunakan `LockService` saat menulis ke sheet.

### Validasi dan keamanan form

- `name`, `contact`, `message` wajib. Batasi panjang: 100, 100, 2000 karakter.
- Pasang field honeypot tersembunyi untuk menahan bot sederhana.
- Awali nilai yang dimulai dengan `=`, `+`, `-`, atau `@` dengan tanda petik tunggal, agar tidak dibaca sebagai rumus.
- Jangan pernah membuat endpoint yang mengirim isi sheet `leads`.

## 8. Kualitas

- **Status data:** setiap daftar punya tampilan memuat, kosong, dan gagal dengan tombol “Coba lagi”.
- **Form:** tombol nonaktif saat mengirim, isian tidak hilang jika gagal, ada konfirmasi jika berhasil.
- **Responsif:** nyaman pada lebar 360px, tanpa gulir horizontal, target sentuh minimal 44px.
- **Aksesibilitas:** HTML semantik, label pada input, fokus keyboard terlihat, teks alt, kontras cukup.
- **Performa:** gambar WebP, lazy loading, rute dimuat terpisah.
- **SEO dasar:** judul dan deskripsi per halaman, sitemap, Open Graph di `index.html`. Pratinjau tautan per halaman butuh prerender, yang ditunda.

## 9. Tahapan dan prompt

| Tahap | Prompt untuk AI | Selesai jika |
| --- | --- | --- |
| 1. Fondasi | “Baca SPEC.md. Buat proyek, token, Header, Footer, dan semua rute.” | Semua rute terbuka di HP dan desktop |
| 2. Halaman | “Bangun semua halaman memakai data/mock.js.” | Tampilan sesuai bagian 3 dan 4 |
| 3. Backend | “Buat Code.gs sesuai bagian 6 dan 7, sertakan langkah deploy.” | GET mengembalikan data dari Sheets |
| 4. Integrasi | “Hubungkan frontend ke API, termasuk semua status dan form.” | Form masuk ke sheet `leads` |
| 5. Rilis | “Periksa bagian 8, perbaiki, lalu siapkan deploy.” | Situs online dan lolos uji di HP asli |

## 10. Isian sebelum mulai

| Data | Isi |
| --- | --- |
| Nama atau merek | \[NAMA\] |
| Nomor WhatsApp | \[NOMOR\] |
| Email | \[EMAIL\] |
| Domain | \[DOMAIN\] |
| Profil singkat | \[2–3 KALIMAT\] |
| 3 proyek terbaik dan screenshot | \[DAFTAR\] |
| Produk, harga, dan isi paket | \[DAFTAR\] |
| Alur kerja jasa dan kisaran harga | \[URAIAN\] |

## Pengembangan berikutnya

Setelah versi awal berjalan: payment gateway, pengiriman produk otomatis, panel admin, dan artikel. Pembayaran memerlukan spesifikasi terpisah, karena status bayar harus diverifikasi di server dan notifikasi gateway perlu diuji dengan Apps Script.
