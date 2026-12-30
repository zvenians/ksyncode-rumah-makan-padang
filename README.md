# ksyncode · Rumah Makan Padang

[Demo langsung](https://ksyncode-rumah-makan-padang.vercel.app/) · [Racik piring](https://ksyncode-rumah-makan-padang.vercel.app/racik) · [Studi kasus](PORTFOLIO.md) · [Keamanan](SECURITY.md)

![Beranda desktop](docs/desktop.png)

## Mencoba pesanan

Buka Racik piring, pilih nasi putih, ayam goreng, sambal ijo, kuah rendang dan perkedel. Total harga awal Rp28.000. Tekan gambar di piring untuk mengurangi. Coba juga “Racik sesuai anggaran”, “Simpan”, atau “Bagikan”. Pilih “Pisah kuah” sebelum memasukkan piring ke keranjang.

Setiap piring bisa memuat sepuluh pilihan, minimal satu berbayar. Keranjang memuat 20 piring. Salin untuk rombongan atau ubah satu per satu. “Kirim pesanan demo” membuat catatan sungguhan di basis data simulasi. Tidak ada pembayaran, pemenuhan pesanan, alamat cabang atau pengiriman. Buka Pesanan untuk memeriksa status, mencetak ke PDF lewat browser atau memesan ulang sesuai harga terkini.

<img src="docs/mobile.png" alt="Beranda seluler" width="300"> <img src="docs/piring.png" alt="Racikan dengan kuah terpisah" width="300">

## Dapur

Buka [Dapur](https://ksyncode-rumah-makan-padang.vercel.app/dapur). Pemilik proyek dapat menyalin ADMIN_KEY atau KITCHEN_KEY dari pengaturan Environment Variables produksi di Vercel. Jangan mengirim kunci di chat, memasukkannya ke URL atau menaruhnya dalam kode. Jika kunci tidak dapat dilihat, buat kunci acak baru minimal 32 byte, rotasi variabel terkait dan lakukan deployment ulang.

Staf dapat berpindah antara antrean aktif dan semua pesanan, membuka halaman berikutnya, memperbarui, membatalkan atau memajukan status. Pemilik juga bisa mengubah harga, mencari menu dan mengganti ketersediaan sekaligus. Ringkasan memakai catatan database. Nilai selesai hanya menghitung pesanan demo dengan tahap selesai. Tekan Perbarui untuk menarik perubahan. Jam dapur memakai WITA.

## Menjalankan proyek

Gunakan Node.js 24 atau 26, npm, PostgreSQL dan satu proyek Vercel terpisah untuk pengembangan. Salin .env.example ke .env.local. Gunakan database Neon pengembangan dan dua nilai berbeda dari pengelola kata sandi. SITE_URL diisi origin HTTPS tanpa garis miring akhir. Jalankan schema.sql lewat SQL Editor Neon. Beri akun aplikasi hak minimum sesuai SECURITY.md.

```sh
npm ci
npm run build
npm run lint
npm test
npm audit --audit-level=high
```

Build menghasilkan halaman, font beserta lisensinya dan modul JavaScript di dist. Untuk uji penuh gunakan Vercel dengan direktori keluaran dist dan perintah npm run build. Setel environment di proyek uji sebelum deployment. Backend memerlukan origin HTTPS yang sama untuk POST dan cookie Secure. Server statis saja tidak menjalankan API. Gunakan Vercel CLI dengan HTTPS lokal atau deployment uji terpisah. Jangan sambungkan preview dari kontribusi luar ke database produksi.

Uji tampilan memakai Playwright dan Chromium. Sediakan Chromium yang kompatibel melalui CHROME_PATH atau instal browser Playwright. Jalankan dengan katalog seed dan BASE_URL yang mengarah ke deployment uji. Tes menulis ulang tiga tangkapan layar di docs. Untuk memeriksa metadata produksi, jalankan tanpa BASE_URL.

```sh
node tests/browser.mjs
node tests/metadata.mjs
```

## Arsitektur

- build.mjs membangun lima dokumen HTML dengan metadata awal. Beranda, menu, dan racik punya poster masing-masing. Pembuat poster di tests/poster.mjs memerlukan BASE_URL yang menayangkan hasil build.
- src/model.ts menghitung biaya dan saran. src/app.ts mengelola piring dan keranjang. src/dapur.ts dimuat ketika staf membuka dapur.
- api/store.js menjalankan fungsi Node.js di Vercel. GET membaca menu. POST menangani sesi, antrean, transaksi dan pengaturan menu.
- schema.sql membuat tabel menu, orders, events dan limits serta seed idempoten. Perubahan harga dan ketersediaan bertahan setelah deployment. Foto, judul, urutan dan kategori 16 komponen dikelola melalui Git. ID yang sudah terpakai harus tetap stabil.
- localStorage menyimpan draf, keranjang, 15 favorit, dan 30 riwayat terakhir pada browser ini. Data tidak berpindah perangkat. Menghapus data situs menghilangkan akses ke riwayat pribadi.

## Publikasi dan biaya

GitHub zvenians/ksyncode-rumah-makan-padang terhubung ke proyek Vercel dengan nama yang sama. Push main memicu produksi. Cek log build, API, metadata dan alias setelah tiap perubahan. Tidak ada Vercel Blob. Semua WebP, SVG dan JPEG publik berasal dari repositori.

[Vercel Hobby](https://vercel.com/docs/plans/hobby) mencantumkan 100 GB Fast Data Transfer, 1 juta permintaan CDN dan 1 juta pemanggilan fungsi dalam kuota. [Penggunaan wajar](https://vercel.com/docs/limits/fair-use-guidelines) membatasi Hobby pada penggunaan pribadi nonkomersial. Evaluasi paket sebelum menerima pesanan bisnis. [Neon Free](https://neon.com/docs/introduction/plans) menyediakan 100 CU-jam per proyek per bulan dan 1 GB per proyek, maksimum total 20 GB. Cek pemakaian aktual di dashboard masing-masing. Tidak ada upgrade berbayar.

## Verifikasi 30 Desember 2026

- Build produksi lulus. TypeScript strict untuk frontend, lint Biome tanpa error dengan saran gaya penulisan. Sembilan tes Node lulus. npm audit melaporkan nol kerentanan yang diketahui.
- Chromium lokal dengan API menu simulasi, lima rute pada 320, 375, 390, 430, 768, 1024, 1280, 1440 dan 1920 piksel tanpa luapan horizontal dokumen. Uji mencakup tambah, simpan, muat ulang, salin, hapus, anggaran dan pencarian. Screenshot di atas berasal dari uji lokal.
- Produksi memberi HTTP 200 untuk lima rute. Chromium pada lebar 390 mengirim pesanan Rp28.000 ke Neon, membaca kembali setelah refresh dan membuka keranjang pesan ulang. Akses pemilik, status, pembatalan dan logout diuji lewat API. Kedua transaksi QA dibatalkan. Belum menguji seluruh aksi staf, perubahan harga di produksi, atau pemulihan cadangan.
- Validator internal memeriksa canonical, kartu X, dimensi JPEG 1200 × 630, URL absolut, CSP, favicon, manifest, robots dan sitemap. Tampilan cache aplikasi sosial belum diuji satu per satu.
- Lighthouse 13.9.1 seluler pada URL produksi, melalui proksi pengujian dengan kunci sertifikat proksi yang diverifikasi. Hasil awal 77/100/100/100. Setelah optimasi, 89/100/100/100 dan 90/100/100/100. Urutan skor adalah performa, aksesibilitas, praktik terbaik dan SEO. Skor lab bisa berubah. Belum ada data lapangan Core Web Vitals atau sertifikasi WCAG.
- Pemeriksaan desain lulus untuk komposisi, identitas, label demo, ukuran layar yang diuji dan dukungan pengurangan gerak. Pemeriksaan lintas mesin browser belum lengkap. Safari, Firefox dan Edge belum diuji.
