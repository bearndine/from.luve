# Setup halaman admin (Supabase + Vercel, gratis)

Website tetap di Vercel. Supabase hanya menyimpan data (produk, kategori, FAQ, medsos, foto) dan akun login admin.
Penghubungnya cuma 2 baris di `js/config.js`: Project URL dan Publishable key. Tidak perlu integrasi khusus di Vercel.

## 1. Buat project Supabase
1. supabase.com > New project (region: Singapore). Simpan database password.
2. Tunggu project selesai dibuat.

## 2. Buat tabel dan import produk lama
1. SQL Editor > New query > paste isi `supabase/schema.sql` > Run.
2. Query baru > paste isi `supabase/seed.sql` > Run.
(Kalau dulu sudah menjalankan versi lama tanpa medsos: jalankan `supabase/add-socials.sql` sekali.)

## 3. Buat akun admin (2 orang)
1. Authentication > Users > Add user > Create new user.
2. Isi email + password, centang Auto Confirm User. Ulangi untuk admin kedua.
3. Authentication > Sign In / Providers: matikan "Allow new users to sign up". WAJIB, supaya orang lain tidak bisa membuat akun sendiri.

Siapa yang bisa login = hanya yang ada di Authentication > Users. Setiap akun di sana punya akses admin penuh.
- Tambah admin: Add user. Hapus akses: delete user tersebut.
- Lupa password: hapus user lalu buat lagi dengan password baru (halaman admin belum punya fitur reset).

## 4. Ambil key dan isi ke website
1. Supabase > Project Settings > API Keys (atau Data API). Catat:
   - Project URL (https://xxxx.supabase.co)
   - Publishable key (sb_publishable_...). Kalau project lama, pakai anon key (diawali eyJ) dari tab Legacy API Keys.
2. Buka `js/config.js`, isi `supabaseUrl` dan `supabaseKey`.
3. JANGAN pernah pakai secret key / service_role key di sini.
Publishable/anon key memang aman ada di kode publik, karena akses datanya dijaga aturan (RLS) di schema.sql: pengunjung hanya bisa membaca, yang bisa mengubah hanya admin yang login.

## 5. Deploy ke Vercel
Website sudah di Vercel (HTML biasa, tanpa build). Cukup upload perubahan ke GitHub (commit + push folder ini): Vercel otomatis deploy ulang. Tidak ada environment variable yang perlu diisi.

## 6. Pakai
Buka `https://domain-kamu/admin`, login. Foto baru yang diupload tersimpan di Supabase Storage dan otomatis diperkecil.
Kalau Supabase belum diisi di config.js, website tetap jalan memakai data lama di `js/products.js`.

## Catatan
- Project Supabase gratis di-pause kalau tidak ada aktivitas sekitar 1 minggu. Buka dashboard-nya untuk mengaktifkan lagi. Kunjungan ke website juga dihitung sebagai aktivitas.
- Kalau login gagal setelah semua benar, coba pakai anon key dari tab Legacy API Keys.
