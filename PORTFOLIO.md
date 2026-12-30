# ksyncode · Dari etalase ke piring

Orang yang mampir ke rumah makan Padang bisa menunjuk lauk sambil bertanya harga. Di layar ponsel, memilih dua lauk sering berarti bolak-balik antara daftar dan keranjang. Proyek ini menguji satu gagasan. Bisakah orang melihat bentuk makanannya dan tahu totalnya sebelum memutuskan?

[Demo](https://ksyncode-rumah-makan-padang.vercel.app) · [Racik langsung](https://ksyncode-rumah-makan-padang.vercel.app/racik)

## Membaca pasar

Kajian ini memakai halaman publik dan contoh menu. Dua sumber berupa ulasan atau direktori. Catatan di kolom terakhir adalah keputusan desain kami. Teknologi internal, kualitas keamanan, penjualan dan kinerja server kompetitor tidak bisa disimpulkan dari halaman publik. Belum ada wawancara atau pengukuran konversi.

| Pembanding | Yang terlihat | Keputusan untuk ksyncode |
| --- | --- | --- |
| [Sederhana](https://www.restoransederhana.id/) | Paket nasi kotak dan rendang kemasan | Salin piring untuk pesanan kantor, lalu ubah satu per satu |
| [Pagi Sore](https://pagisorepadang.org/) | Identitas tradisi masakan | Gunakan ciri rumah makan langsung di papan nama |
| [Garuda](https://medantourism.medan.go.id/kuliner/public/detail/103) | Dinas pariwisata menonjolkan rendang dan ayam | Keduanya bisa langsung dipilih di beranda |
| [Sari Ratu](https://sariratu.com/menu) | Foto dan harga dalam materi menu | Simpan harga sebagai angka agar bisa dicari dan dihitung |
| [Payakumbuah](https://payakumbuah.com/menu/) | Deskripsi lauk dan kanal pemesanan eksternal | Selesaikan racikan di satu layar sebelum pindah konteks |
| [Bareh Solok Balikpapan](https://restaurantguru.com/RM-Padang-Bareh-Solok-Balikpapan) | Direktori lokal dan ulasan | Hindari menyamakan data pihak ketiga dengan stok dapur |
| [Natrabu Bintaro](https://www.lemon8-app.com/%40coffeeteaandmystory/7348581053155508737?region=id) | Ulasan pengalaman makan bersama | Catatan penyajian per piring mencegah kuah tercampur |
| [Chipotle](https://www.chipotle.com/order/build/burrito-bowl?restaurant=401) | Pemilihan komponen bowl | Biarkan pengguna mulai tanpa nasi |
| [Sweetgreen](https://order.sweetgreen.com/spectrum/menu?category=custom) | Menu racik sendiri | Tautan ringkas menyimpan kombinasi favorit |
| [CAVA](https://cava.com/menu) | Bowl siap pilih dan campuran bahan | Kombinasi otomatis untuk anggaran tertentu |

## Enam keputusan produk

1. Piring kosong menerima sampai sepuluh komponen. Ketuk potongan untuk mengangkatnya. Foto mengingatkan pengguna apa yang telah dipilih.
2. Rekomendasi mengurutkan kombinasi nasi, lauk dan pelengkap yang tersedia dari nilai tertinggi di bawah batas pengguna. Ini pencocokan deterministik. Ia tidak mencakup setiap kombinasi.
3. Kata “gratis” menyaring pelengkap tanpa biaya. Piring tetap perlu satu komponen berbayar.
4. Kuah bisa dipisah per bungkus. Dapur melihat instruksi di baris piring terkait.
5. Tautan menggunakan fragmen URL berisi nomor menu dan opsi kuah. Penerima melihat harga terkini tanpa mendapat nomor pesanan.
6. Pesanan rombongan bisa berisi salinan yang diedit sendiri. Cetak rincian dari riwayat untuk membagi pesanan.

## Arah visual

[Menu satu lembar Envato](https://elements.envato.com/indonesian-cuisine-single-page-menu-QXANX49) dan [menu restoran Indonesia](https://elements.envato.com/indonesian-restaurant-menu-X4F4YWN) menjadi titik awal penyusunan harga. [Ilustrasi masakan](https://elements.envato.com/indonesian-food-illustration-3P5PEFH) dan [kemasan Padang di Behance](https://www.behance.net/gallery/93348519/Masakan-Padang-Pattern-Packaging) memberi konteks untuk bentuk dan warna. [Food Configurator](https://dribbble.com/shots/3866378-Food-Configurator-Design) menjadi pembanding interaksi. [Eat Genesis](https://www.lapa.ninja/post/eat-genesis/) memberi contoh beranda makanan yang mengandalkan komposisi. Tidak ada templat atau foto dari referensi yang disalin.

Pencarian di Awwwards, Siteinspire, Land-book, Godly dan Mobbin memberi hasil umum atau terbatas. Figma Community memblokir penelusuran. Referensi yang tidak dapat diverifikasi tidak dijadikan dasar klaim.

Riset [anti-slop](https://github.com/miqdadbadjuber/anti-slop) mencakup aturan pokok dan daftar periksa antarmuka, bahasa, aksesibilitas, layar kecil dan kode. [Catatan desain](DESIGN.md) menjelaskan warna dan tipografi. Foto piring serta lembar bahan dibuat dengan generator gambar dan dipotong menjadi WebP. Tidak ada klaim foto hidangan restoran sungguhan. Logo menggabungkan atap gonjong dengan mangkuk. “Piringmu, pilihanmu” merangkum kendali pengunjung atas isi dan biaya.

Audit pertama menemukan tombol terlalu rendah di layar lebar dan panah yang meleset dari rendang. Versi revisi menyesuaikan ukuran piring dengan rasio layar. Ponsel menghilangkan catatan tangan dan menahan piring di atas daftar.

## Perbandingan teknis

| Proyek terbuka | Pelajaran arsitektur | Batas penerapan |
| --- | --- | --- |
| [Medusa](https://github.com/medusajs/medusa) | Pisahkan katalog dari transaksi | Satu toko cukup dengan satu fungsi |
| [Saleor](https://github.com/saleor/saleor) | Harga dan ketersediaan milik server | Tidak perlu GraphQL untuk satu kanal |
| [Next.js Commerce](https://github.com/vercel/commerce) | HTML awal dan keranjang interaktif | HTML statis mengurangi kerja server |
| [TastyIgniter](https://github.com/tastyigniter/TastyIgniter) | Pisahkan antrean restoran dan area pelanggan | Hak akses dapur dibatasi |
| [Django Oscar](https://github.com/django-oscar/django-oscar) | Pisahkan isi keranjang dan catatan final | Simpan snapshot komponen dan total di PostgreSQL |

[Menu, please!](https://www.producthunt.com/products/menu-please) dan [CodePen](https://codepen.io/LeReiver/pen/PRKNyp) memberi konteks pencarian menu. [Codrops](https://tympanus.net/codrops/2011/08/16/circular-content-carousel/) dan [React Bits](https://www.reactbits.dev/components/circular-carousel) menjadi pembanding posisi melingkar. [21st](https://news.21st.dev/blog/react-product-card-checkout-components) mengarahkan perhatian ke ringkasan sebelum kirim. [Motion](https://motion.dev/troubleshooting/reduced-motion-disabled) dan [GSAP](https://gsap.com/docs/v3/GSAP/gsap.matchMedia%28%29/) dibaca untuk preferensi gerak. Biaya tekstur [Three.js](https://threejs.org/manual/pages/textures.html) tidak diperlukan untuk piring datar. CSS dan koordinat polar cukup. Tidak ada kode dari contoh yang dimasukkan.

## Hasil yang bisa diulang

Buka [contoh piring](https://ksyncode-rumah-makan-padang.vercel.app/racik#0,2,10,12,5a). Dengan harga awal, nasi Rp6.000, ayam Rp17.000, perkedel Rp5.000, sambal ijo dan kuah rendang gratis menjadi Rp28.000. Salin sekali menjadi Rp56.000. Ubah harga di dapur untuk menguji validasi saat kirim.

![Simulasi piring](docs/piring.png)
