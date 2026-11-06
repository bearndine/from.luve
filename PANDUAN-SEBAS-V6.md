# From.Luve Creative Studio V6 — Panduan untuk Sebas

**Status:** V6 Builder Beta, siap diuji di staging. **Belum boleh menggantikan V5 Production.**

## Sudah dibuat

- Editor visual dengan panel elemen, canvas, inspector, drag/drop struktur, dan double-click untuk mengedit teks.
- 10 jenis block: Section, Columns, Heading, Text, Button, Image, Products, Quote, Divider, Spacer.
- Editor tampilan desktop / tablet / HP, pengaturan warna, font asli From.Luve, jarak, ukuran, sudut, dan efek.
- Page Manager untuk halaman, blog post, serta template header/footer khusus halaman V6.
- Starter template, produk dinamis Supabase, upload gambar, undo/redo, local backup, impor/ekspor JSON.
- Draft tersimpan di database, Publish terpisah, unpublish, version history, pemulihan versi lama sebagai draft.
- RLS admin dan RPC transaksi dengan pengecekan versi agar dua admin tidak saling menimpa tanpa peringatan.

## Cara mencobanya dengan aman

1. **Backup V5 terlebih dahulu.** Jangan mengubah branch `main`.
2. Buat branch baru, misalnya `creative-studio-v6-staging`, dari V5 terakhir yang sudah stabil. Ekstrak ZIP patch, lalu salin file/foldernya ke lokasi yang sama di repository branch tersebut. **Jangan sekadar mengunggah ZIP sebagai satu file**, karena Vercel tidak akan menerapkan isi ZIP itu sebagai source website.
3. Buat **proyek Supabase khusus staging** (bukan database From.Luve yang live), lalu siapkan struktur database V5, data contoh, dan admin yang sah. UID staging mungkin berbeda dari UID Production.
4. Di branch staging, arahkan `js/config.js` ke URL dan **publishable key** proyek Supabase staging. Jangan pernah memakai `service_role` key di browser.
5. Buka Supabase staging → SQL Editor, jalankan `supabase/migrations/03_creative_studio_v6.sql` setelah `site_admins` staging siap.
6. Deploy branch staging ke **Vercel Preview**. Buka `https://URL-PREVIEW/studio-v6.html`, masuk dengan admin staging, lalu uji membuat dan menerbitkan halaman.
7. Buka `https://URL-PREVIEW/page-v6.html?slug=slug-halaman` dan `https://URL-PREVIEW/journal-v6.html`.
8. Sebelum produksi, verifikasi keamanan dan fitur memakai daftar di `docs/V6-SETUP.md`.

## Penting dipahami

- Ini pengembangan **fondasi website builder**, bukan WordPress/Elementor lengkap.
- **V5 homepage, katalog, detail produk, keranjang, dan checkout masih memakai engine V5.** V6 saat ini menambahkan halaman dan artikel baru, bukan langsung mengambil alih semuanya.
- Template header/footer V6 baru berlaku pada halaman V6.
- Tombol Publish V6 hanya menerbitkan halaman pada sistem V6, tetapi tetap harus diuji dengan data staging.
- Pengujian lokal sudah lolos; pengujian database Supabase sungguhan dan deployment Vercel belum dilakukan dari lingkungan pengembangan ini.
- Mengubah site utama supaya semua halaman bisa diedit lewat V6 merupakan milestone lanjutan dan membutuhkan migrasi komponen toko serta regression testing.

**Kesimpulan:** Pakai ZIP ini untuk membuka pengembangan dan pengujian V6 secara terisolasi. Jangan merge ke `main` sebelum pengujian benar-benar selesai dan owner menyetujuinya.
