# Keamanan dan privasi ksyncode

## Batas penggunaan

Aplikasi publik adalah demonstrasi. Jangan masukkan data pelanggan sungguhan. Tidak ada kolom identitas, pembayaran, unggahan, tujuan URL bebas atau pengiriman pesan eksternal. Nama menu berasal dari daftar tetap. Perangkat menyimpan pilihan dan nomor pesanan. Server menyimpan UUID, isi, pilihan penyajian, total, tahap dan waktu. Siapa pun dengan UUID lengkap dapat membaca tahap dan total. Hindari membagikan UUID lengkap.

## Kendali

- Kunci akses acak terpisah untuk pemilik dan dapur berada di pengaturan produksi terenkripsi. Verifikasi memakai pembandingan waktu konstan. Aplikasi tidak menerima kata sandi buatan pengguna. Cookie __Host-rm ditandatangani HMAC, Secure, HttpOnly, SameSite Strict dan berlaku empat jam. Logout menghapus cookie di browser. Rotasi kunci dan deployment ulang membatalkan semua sesi per peran.
- Hak dapur terbatas pada antrean dan perubahan status. Hanya pemilik dapat mengubah harga dan ketersediaan. Jejak aktivitas mencatat peran dan perubahan. Belum ada akun individual, MFA aplikasi, pencabutan sesi tunggal atau atribusi personal. Aktifkan MFA di akun penyedia.
- Origin HTTPS harus sesuai host. Hanya POST JSON untuk perubahan. Batas aplikasi 8192 byte berdasarkan header dan panjang data terurai. Pembatasan dicatat di PostgreSQL per menit memakai HMAC alamat jaringan dan waktu. Batas enam permintaan login dan 60 operasi lain per bucket. GET katalog tidak dibatasi di aplikasi. Batas aplikasi bekerja sesudah fungsi dipanggil, sehingga konsumsi sumber daya masih mungkin. Pantau WAF, batas platform dan kesalahan 429 atau 503.
- Query berparameter, validasi ID dan jumlah, batas harga serta pemeriksaan stok dan total di server. Penguncian baris menu ketika memasukkan pesanan. UUID mencegah pengiriman ulang identik membuat dua baris. Tahap pesanan bergerak maju atau dibatalkan. Koneksi database menggunakan TLS dan kredensial khusus server.
- CSP membatasi sumber ke origin sendiri, melarang frame dan objek. Gaya inline dibutuhkan untuk posisi makanan. HSTS, nosniff, no-referrer, Permissions Policy dan no-store untuk API. Tidak ada pustaka JavaScript pihak ketiga yang diunduh dari CDN oleh browser.
- Tidak ada Turnstile aktif. Tambahkan verifikasi server sebelum membuka transaksi riil. Penyerang terdistribusi, pemborosan kuota, akses pada perangkat bersama dan pencurian kunci staf tetap menjadi risiko.

## Operasional database

Gunakan role login khusus tanpa hak pemilik, tanpa CREATE, tanpa keanggotaan role lain dan dengan sandi acak yang dibuat secara privat. Sesudah menjalankan schema.sql sebagai pemilik, hak aplikasi adalah sebagai berikut.

```sql
GRANT SELECT, UPDATE ON menu TO rm_app;
GRANT SELECT, INSERT, UPDATE ON orders TO rm_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON limits TO rm_app;
GRANT SELECT, INSERT ON events TO rm_app;
```

Batasi akses administrator Neon dan Vercel. Gunakan DATABASE_URL khusus aplikasi sebagai variabel sensitif hanya pada produksi. Jangan menyalin URL koneksi ke tiket, tangkapan layar atau log. Jangan menggunakan kredensial pemilik di aplikasi.

## Cadangan, pemulihan dan pemeliharaan

Siapkan profil koneksi PostgreSQL privat dengan TLS dan berkas sandi berizin 0600. Buat cadangan sebelum migrasi. Contoh berikut memakai profil khusus operator, dengan tujuan pemulihan berupa database baru yang kosong.

```sh
umask 077
pg_dump --dbname=service=rm_backup --format=custom --no-owner --no-acl --file=rm.dump
pg_restore --list rm.dump
pg_restore --exit-on-error --no-owner --no-acl --dbname=service=rm_recovery rm.dump
```

Enkripsi arsip dan simpan di tempat privat di luar Git. Bandingkan jumlah baris, uji menu dan pesanan, buat ulang hak role, lalu arahkan variabel aplikasi ke database hasil pemulihan. Pertahankan database asal sampai verifikasi selesai. Rollback Vercel hanya mengembalikan kode. Backup terjadwal dan latihan pemulihan belum dijalankan. Bersihkan data demo berkala sebagai pemilik. Bucket lama dibersihkan saat bucket baru digunakan. Log aktivitas dan pesanan belum memiliki retensi otomatis.

## Pemeriksaan dan respons

Tinjauan kode, lint, pemeriksaan tipe, npm audit, pencarian pola rahasia pada berkas terlacak dan tes batas request dilakukan. Tidak ada temuan Critical atau High yang diketahui dari pemeriksaan ini. Hasil terbatas pada cakupan uji dalam README. Dependabot dikonfigurasi mingguan. Verifikasi pengaturan pemindaian rahasia GitHub secara berkala. Tidak ada uji beban atau eksploitasi. Bila ada indikasi insiden, hentikan penerimaan pesanan, rotasi kunci terdampak, tinjau log privat, pulihkan build yang dipercaya dan jalankan kembali pengujian.

Rujukan [OWASP Top 10](https://top10.owasp.org/2025/), [ASVS](https://asvs.owasp.org/), [OWASP API](https://owasp.org/API-Security/editions/2023/en/0x11-t10/), [CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html), [MDN CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy), [GitHub](https://docs.github.com/en/code-security/reference/secret-security/secret-types), [Vercel](https://vercel.com/docs/security) dan [Cloudflare](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/).
