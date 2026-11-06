# From.Luve V5: Laporan pengujian

## Sudah diuji di lingkungan lokal

- Semua file JavaScript V5 lulus `node --check` (tidak ada error sintaks).
- Render HTML ketujuh halaman publik (Home, Catalog, Product, Cart, About, FAQ, Contact) dalam browser pengujian dengan CSS dan JavaScript inline: semua memiliki main content, tidak ada error JavaScript, tidak ada horizontal overflow pada lebar 390 px. Pengujian Add to Bag di homepage memperbarui badge dari 0 ke 1.
- Simulasi konfigurasi Studio terpublikasi: headline baru tampil, warna tombol berubah, Featured dapat disembunyikan, dan section baru muncul. Tidak ada pageerror.
- Simulasi Supabase admin yang terotorisasi: Creative Studio berhasil dirender. Editor Homepage menampilkan 42 field, Appearance menampilkan 8 kontrol warna dan 12 slider, Add Section menghasilkan editor blok baru, tombol Publish aktif saat draft berbeda dari versi publikasi. Tidak ada pageerror.
- Pemeriksaan byte: 21 berkas aset di folder `assets` pada V4 dan V5 identik, termasuk foto bracelet asli, GIF, serta logo.

## Belum diuji pada infrastruktur sebenarnya

- Login, query, upload, dan Publish terhadap proyek Supabase milik pengguna.
- Perubahan schema dan RLS di database nyata (belum dieksekusi).
- Iframe preview melalui URL staging (browser pengujian di lingkungan ini memblokir navigasi jaringan; renderer inline digunakan untuk menguji fungsi UI).
- Pengujian visual lengkap desktop dan mobile pada Vercel, serta checkout WhatsApp end-to-end dengan nomor asli.

**Status:** kandidat staging, belum boleh dianggap siap production sebelum pemeriksaan tersebut selesai.
