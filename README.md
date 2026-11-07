# From.Luve — Website V10

Website toko From.Luve berbasis HTML, CSS, dan JavaScript vanilla. Katalog memakai Supabase; hosting dan preview deployment memakai Vercel.

## Mulai di komputer

Jalankan dari folder project di PowerShell:

```powershell
py -m http.server 8000
```

Buka `http://localhost:8000/`. Halaman Admin tersedia di `http://localhost:8000/admin.html`. Tekan `Ctrl+C` di PowerShell untuk menghentikan server.

## Struktur project

```text
.
├── assets/                 Logo, GIF hero, foto produk, dan favicon
├── css/                    Gaya storefront, Admin, dan Studio
├── docs/                   Panduan SEO, setup, dan catatan rilis
│   └── archive-*.md        Catatan implementasi versi terdahulu
├── fonts/                  Font resmi From.Luve
├── js/                     Storefront, katalog, Admin, dan Studio
├── supabase/               Skema dan migrasi database yang tersedia
├── tests/                  Pemeriksaan otomatis dan browser QA
├── tools/diagnostics/      Pemeriksa koneksi Supabase read-only
├── index.html              Homepage
├── catalog.html            Katalog produk
├── about.html              Our Story
├── faq.html                FAQ
├── contact.html            Contact
├── product.html            Detail produk
├── cart.html               Keranjang dan alur checkout
├── admin.html              Admin dan Full-Site Studio
├── sitemap.xml             Sitemap untuk mesin pencari
└── robots.txt              Aturan crawling
```

## Halaman dan pengelolaan

Halaman utama publik adalah Home, Shop, Our Story, FAQ, dan Contact. Admin/Studio dibuka melalui `admin.html`; halaman Admin tidak dimaksudkan untuk diindeks mesin pencari. Halaman `page-v6.html` dan `journal-v6.html` mendukung fitur konten V6 yang sudah ada.

Checker di `tools/diagnostics/supabase-check.html` hanya membaca status tabel dan ditandai `noindex`. Gunakan hanya untuk pemeriksaan yang memang diperlukan; jangan jadikan alat itu sebagai bukti bahwa izin tulis atau kebijakan akses Admin sudah benar.

## Upload dan preview Vercel

1. Buat branch kerja baru dari branch utama repository.
2. Unggah isi folder project ini ke branch tersebut. Jangan unggah folder `.git`, file `.env`, kredensial, atau folder dependency lokal.
3. Buat Vercel Preview untuk branch dan periksa tampilan desktop serta ponsel sebelum rilis.
4. Pastikan navigasi, katalog, pencarian/filter, detail produk, keranjang, checkout WhatsApp, dan login Admin tetap bekerja.
5. Gabungkan ke branch utama hanya setelah Preview disetujui pemilik repository.

## Data dan aset yang dilindungi

- Project memakai koneksi Supabase yang sudah dikonfigurasi. Jangan reset, seed ulang, atau menjalankan migrasi ke Production sebagai bagian dari perubahan tampilan.
- Jangan menaruh `service_role` atau secret key di JavaScript frontend. Simpan konfigurasi rahasia di pengaturan environment server bila memang diperlukan.
- Pertahankan logo resmi, `assets/hero.gif`, font BubbleGum dan Workear, foto produk asli, isi produk, serta palet resmi From.Luve.
- Perubahan di folder `supabase/` bukan langkah upload rutin. Tinjau target project dan dampak migrasi sebelum menjalankan SQL apa pun.
- Panduan terkait: [SEO dan Google Search Console](docs/GOOGLE-SEO.md), [setup V6](docs/V6-SETUP.md), [setup keamanan Admin](ADMIN-SETUP-V5.md).

## Catatan teknis

Project ini tidak memerlukan proses build untuk storefront. `vercel.json` mengatur URL bersih dan header cache. Sebelum mengganti atau menghapus berkas, periksa pemanggilan dari HTML dan JavaScript agar fitur Admin, Studio, dan halaman publik tetap terhubung.