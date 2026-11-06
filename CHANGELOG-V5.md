# Perubahan V4 → V5

## Admin (benar-benar berubah)

- Admin tidak lagi hanya menampilkan pengaturan lama: antarmuka Creative Studio baru sekarang muncul sebagai tab utama.
- Sidebar kategori pengaturan, editor form intuitif, preview desktop/mobile dan kontrol Publish.
- Semua konten halaman dapat disunting lewat form; section homepage dapat diurutkan, disembunyikan atau ditambahkan.
- Tema dan tipografi dapat disesuaikan (warna, ukuran, font, lebar konten, padding, radius, shadow, lebar logo, tinggi header, dll).
- Upload foto editorial opsional dan font berlisensi ke Storage Supabase; tidak mengganti file original.
- Draft di browser, revisi tersimpan di Supabase, import/export pengaturan JSON, tombol reset default.
- Menu Domain Guide **dihapus** dari admin.
- Products, Categories, FAQ, Social & Settings dari admin lama tetap dipertahankan untuk pengelolaan data.
- Verifikasi user id anggota `site_admins` sebelum dashboard bisa digunakan.

## Storefront

- Konfigurasi Creative Studio dibaca dari `settings.studio_config` Supabase di semua halaman.
- Preview hanya membaca draft lokal jika URL mengandung `studio_preview=1`.
- Perbaikan gambar kategori agar ID kosong tidak memilih produk pertama.
- Tujuh bracelet tetap menggunakan foto original, tanpa photoshoot AI.
- Hero GIF dan logo resmi tidak berubah.
- Ada fallback katalog lokal jika Supabase tidak dapat diakses.

## Hal-hal yang masih perlu dilakukan oleh pemilik

- Daftarkan admin di `site_admins` dan jalankan migration RLS yang disertakan.
- Pertahankan file font asli dari proyek sebelumnya. Paket ini tidak membagikan ulang binary font.
- Uji tampilan serta database di Vercel Preview sebelum mengganti versi live.
- Tidak ada deployment atau perubahan database nyata yang dilakukan di lingkungan pembuatan ini.
