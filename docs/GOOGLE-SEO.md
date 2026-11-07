# Google Search: tampil dan berkembang secara bertahap

Cuplikan pada Google terdiri dari judul hasil, URL, dan ringkasan halaman. Google membuatnya otomatis dari title, heading, isi halaman, dan kadang meta description. Metadata yang lebih jelas memberi sinyal yang lebih baik, tetapi Google tetap dapat memilih teks lain.

## Perubahan teknis pada paket ini

- Title dan meta description unik untuk Home, Shop, Our Story, FAQ, Contact, Product, dan Bag.
- Open Graph/Twitter metadata, canonical ke host `https://www.fromluveaccessories.com`, `WebSite` JSON-LD untuk menyatakan nama situs From.Luve, dan Organization JSON-LD di Home.
- Favicon brand 128×128 tersedia di `/favicon.png` memakai salinan identik dari aset favicon resmi.
- Sitemap mencantumkan halaman publik utama dan Journal.
- Filter katalog memakai canonical Shop. Bag diberi `noindex`; halaman admin dan Studio tetap non-indexable.
- Product detail memakai nama/deskripsi/foto produk yang tersedia. Google dapat membaca JavaScript, tetapi hasil rendering perlu diperiksa lewat URL Inspection.

## Daftarkan atau perbarui Google Search Console

Lakukan setelah source ini berada di deployment publik `https://www.fromluveaccessories.com`, bukan hanya Vercel Preview.

1. Buka [Google Search Console](https://search.google.com/search-console/) dan tambahkan properti **URL prefix** `https://www.fromluveaccessories.com/`.
2. Pilih verifikasi **HTML file**. File verifikasi yang sesuai sudah ada di root proyek: `google5da2043adafa2b3c.html`. Jangan ubah nama atau isi file. Jika Search Console meminta file berbeda, unduh file baru itu dan taruh di root.
3. Setelah deployment selesai, pastikan `https://www.fromluveaccessories.com/google5da2043adafa2b3c.html` bisa dibuka dan menampilkan baris verifikasi Google. Klik **Verify** di Search Console.
4. Di menu **Sitemaps**, kirim `sitemap.xml`. Status sukses berarti Google dapat mengambil sitemap; bukan jaminan semua halaman terindeks.
5. Di **URL Inspection**, periksa Home. Pilih **Test Live URL** dan lihat hasil/rendered HTML: pastikan title, deskripsi, teks utama, gambar, dan canonical terlihat serta tidak ada error. Jika bisa diindeks, pilih **Request indexing**. Ulangi untuk Shop, Our Story, FAQ, dan Contact.
6. Jangan minta indexing untuk `/cart.html`, `/admin.html`, `/studio-v6.html`, atau preview/staging.
7. Pantau **Page indexing**, **Sitemaps**, **Core Web Vitals**, dan **Performance → Search results**. Gunakan kueri dan halaman yang mendapat impressions untuk merencanakan konten berikutnya.

Jika domain sudah diverifikasi di Search Console, buka properti yang benar lalu kirim ulang sitemap dan periksa URL; tidak perlu membuat properti duplikat.

## Agar posisi pencarian membaik

- Buat halaman produk yang dapat dibuka lewat URL stabil, dengan nama jelas, foto asli ber-alt-text deskriptif, detail bahan/ukuran, serta harga dan stok yang benar. Jangan mengarang harga/rating atau markup produk jika datanya belum akurat.
- Tambahkan informasi pengiriman, pembayaran, retur, kontak, dan cerita brand yang membantu pembeli mengambil keputusan.
- Gunakan frasa yang benar-benar dicari pelanggan secara alami di judul dan deskripsi; hindari mengulang kata kunci berlebihan.
- Hubungkan halaman dengan tautan HTML biasa. Bagikan halaman dari profil sosial resmi dan upayakan tautan/ulasan dari sumber relevan yang tepercaya.
- Jaga kenyamanan ponsel dan kecepatan gambar. Gunakan Search Console bersama pertanyaan pelanggan dan data penjualan untuk memperjelas halaman.

Indexing bisa memerlukan waktu dan permintaan indexing tidak menjamin halaman masuk Google. Metadata dan sitemap juga tidak menjamin posisi tertentu.

## Referensi Google

- [Title links](https://developers.google.com/search/docs/appearance/title-link)
- [Snippets dan meta descriptions](https://developers.google.com/search/docs/appearance/snippet)
- [JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- [Kirim sitemap di Search Console](https://support.google.com/webmasters/answer/7451001)
- [URL Inspection dan request indexing](https://support.google.com/webmasters/answer/9012289)

