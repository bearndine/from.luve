# Checklist sebelum merilis V5

- [ ] Backup V4 dan ekspor data Supabase sudah disimpan.
- [ ] Folder font asli dari proyek sendiri tetap tersedia.
- [ ] Daftarkan akun admin pada `site_admins` melalui dua script SQL V5.
- [ ] Konfirmasi user yang bukan admin tidak bisa menyimpan produk maupun `studio_config`.
- [ ] Deploy ZIP V5 ke Vercel Preview, tidak langsung production.
- [ ] Login `/admin.html`, pastikan Creative Studio tampil.
- [ ] Edit headline sebagai draft, buka preview, konfirmasi website publik belum berubah.
- [ ] Publish percobaan, cek website staging menampilkan perubahan, tes riwayat restore.
- [ ] Cek versi desktop/mobile Homepage, Catalog, Product, Cart, About, FAQ, Contact.
- [ ] Cek foto ketujuh bracelet tidak diganti dan gambar sticker tetap muncul.
- [ ] Uji produk, stok, varian, harga sesuai database.
- [ ] Uji cart persist dan WhatsApp message, catatan, serta harga yang belum tersedia.
- [ ] Cek Instagram, TikTok, Threads dari Social & Settings.
- [ ] Periksa output setelah menambah section baru dan mengubah spacing di mobile.
- [ ] Siapkan rollback deployment lama di Vercel jika ada masalah.
- [ ] Publikasikan ke production hanya setelah disetujui dan dites.
