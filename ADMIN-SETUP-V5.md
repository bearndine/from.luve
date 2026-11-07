# Panduan From.Luve Creative Studio V5

Website publik tetap dapat memakai data produk dan konfigurasi Supabase yang lama. **Admin V5 baru dapat digunakan sesudah akun admin didaftarkan secara eksplisit di Supabase.** Ini sengaja dilakukan supaya akun lain yang kebetulan login tidak dapat mengubah produk maupun desain.

## Persiapan satu kali (Supabase)

1. Simpan backup website V4 dan database Supabase. Jangan langsung mengganti website produksi.
2. Buka **Supabase → SQL Editor**. Jalankan `supabase/migrations/01_create_site_admins.sql`.
3. Buka **Supabase → Authentication → Users**. Temukan akun yang selama ini dipakai untuk masuk admin From.Luve. Salin **User UID** (bukan API key).
4. Di SQL Editor, jalankan perintah berikut dengan User UID milikmu:

```sql
INSERT INTO public.site_admins (user_id)
VALUES ('GANTI_DENGAN_UUID_AKUN_ADMIN_ASLI')
ON CONFLICT (user_id) DO NOTHING;
```

5. Jalankan `supabase/migrations/02_enforce_admin_security.sql`. Skrip kedua ini akan gagal jika belum ada admin yang terdaftar. Data produk tidak dihapus.
6. Upload V5 ke **Vercel Preview** terlebih dahulu, bukan production. Buka `admin.html` dan login memakai akun yang barusan didaftarkan.
7. Uji akses Products, Categories, FAQ, Social & Settings, serta Creative Studio. Uji satu perubahan draft, buka preview, lalu Publish setelah sesuai.

**Keamanan:** Jangan memasukkan `service_role` key, password Supabase, atau token rahasia ke `js/config.js`. Website menggunakan publishable key dan Row Level Security. Sebelum produksi, periksa kebijakan RLS kustom lain di Supabase yang mungkin juga memberikan akses tulis.

## Cara memakai Studio dengan cepat

- **Homepage**: ubah headline, deskripsi, tombol, judul featured, kategori, spotlight, dan langkah pemesanan.
- **Sections**: aktifkan/nonaktifkan section, pindahkan naik/turun, atau tambah section baru (teks, foto + teks, atau CTA).
- **Page copy**: ubah teks Catalog, Product Detail, Cart, About, FAQ dan Contact.
- **Design system**: atur warna, font, skala tulisan, padding kiri/kanan, jarak section, lebar konten, rounded corner, tinggi header, bayangan, dan ukuran logo.
- **Images & products**: pilih produk asli untuk Featured, Story, About dan kategori. Kamu juga dapat mengunggah foto editorial opsional. Foto produk asli tetap tersedia.
- **Header & footer**: ubah teks navbar, announcement, search, footer. Klik tautan Social & Settings untuk mengelola Instagram, Threads, TikTok, dan WhatsApp.
- **Shopping**: atur label harga yang belum tersedia, teks WhatsApp, dan pesan keranjang.
- **SEO**: judul dan deskripsi halaman.
- **Publish & history**: tinjau draft, publikasi, memuat versi desain sebelumnya, reset default, ekspor serta impor JSON.

**Penting:** Saat mengedit, perubahan tersimpan sebagai draft di browser itu saja. Untuk menampilkan ke pelanggan, klik **Publish**. Jika terjadi masalah tampilan setelah Publish, buka **Publish & history → Load as draft**, tinjau, lalu Publish ulang.

## Bagian yang sengaja tidak diubah

- Logo resmi (`assets/luve-logo.png`) tidak digambar ulang dan hero GIF (`assets/hero.gif`) tetap asli.
- Foto bracelet yang dipakai adalah foto original sesuai permintaanmu.
- **Tidak ada menu pergantian domain** di admin. Domain dan DNS bukan bagian dari sistem personalisasi konten.
- Publish di Studio tidak mengubah produk, database schema, maupun deployment Vercel. Rollback deployment dilakukan terpisah.

## Cara menguji dengan aman

Gunakan server lokal (`python -m http.server 8000`) atau Vercel Preview. Buka website di desktop dan mobile. Uji input, kartu produk, filter, variant, keranjang, WhatsApp, FAQ, tautan sosial dan preview CMS. Koneksi langsung ke database Supabase belum dapat diverifikasi dari lingkungan pembuatan ini, jadi pengujian menggunakan akun admin asli dan URL staging adalah wajib.

### Font asli

Paket ekspor V5 tidak mendistribusikan ulang file font. Sebelum menjalankan, pertahankan folder `fonts` milik proyek asli pada lokasi yang sama, dengan file BubbleGum dan Workear yang sebelumnya digunakan. Fitur upload WOFF2 di admin menerima font berlisensi milikmu sendiri.
