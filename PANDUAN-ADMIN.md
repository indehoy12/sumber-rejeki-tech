# SRT Admin

Buka **SETUP-FIREBASE.html** di browser komputer untuk panduan aktivasi. Akses admin di domain utama dengan akhiran **/admin**. Dashboard tidak memiliki menu pendaftaran publik. Google Sign-In memastikan identitas. Firestore Rules memeriksa UID, provider Google dan status email terverifikasi. Verifikasi akses berlangsung sebelum pembacaan data internal. Hak pemilik tidak ditentukan oleh alamat halaman.

## Alur pesanan pertama

1. Isi **Pengaturan → Edit profil** untuk menyiapkan kop surat dan penanda tangan. Data rekening di sini bersifat privat. Nilainya bisa masuk ke dokumen tagihan yang dipilih. Tinjau dokumen sebelum mengirim.
2. Coba **/contact?paket=wedding** dengan data uji pada mode latihan. Pilih Formulir website, isi nama, kontak dan rincian. Jika memilih WhatsApp, tekan Kirim di aplikasi WhatsApp kemudian catat sendiri percakapan yang diterima. Aplikasi tidak membaca pesan WhatsApp.
3. Di **Konsultasi** pilih Buka, catat riwayat kontak dan tanggal tindak lanjut. Pilih Jadikan proyek. Periksa nama serta kontak. Jika kontak sudah ada, data klien tersebut digunakan kembali. Jika satu nomor dipakai beberapa orang, periksa klien pada proyek setelah konversi. Jangan mengubah prospek yang sama menjadi proyek berkali-kali.
4. Di **Proyek**, lengkapi lingkup, fitur yang dikecualikan, penanggung jawab melalui data klien, nominal privat, status dan target. Serahkan proposal dari **Dokumen**. Persetujuan dan pengiriman dilakukan di luar aplikasi. Simpan buktinya.
5. Buat satu invoice sesuai kesepakatan. Catat setiap penerimaan yang sudah dikonfirmasi pada tagihan tersebut. Untuk pemisahan per termin, pastikan nilai setiap invoice hanya sebesar termin terkait. Jangan menambah penerimaan yang sama di Keuangan.
6. Buat agenda dan centang SOP sesuai bukti kerja. Jalankan uji penerimaan. Buat BAST, catat pekerjaan lanjutan dan periksa status pembayaran.
7. Setelah selesai, ubah status proyek, isi tanggal aktual, jam, revisi dan skor. Periksa Laporan, buat tiket dukungan bila perlu, lalu cadangkan JSON.

## Panduan 15 modul

| Menu | Cara menggunakan |
|---|---|
| 01 Ringkasan | Cek jumlah klien dan konsultasi baru, arus kas, pekerjaan aktif, tagihan, jadwal mendesak dan aktivitas. Tombol lonceng membuka kalender. |
| 02 Konsultasi | Kiriman website masuk berstatus Baru. Gunakan Buka untuk mengedit, mengisi catatan dan tindak lanjut. Pilih Jadikan proyek. Tautan WhatsApp dan email membuka draf, tanpa mengirim pesan otomatis. |
| 03 Klien | Tambahkan kontak utama, instansi, alamat dan riwayat komunikasi. Buka ringkasan proyek atau riwayat tagihan per klien. Pilih + Proyek untuk pesanan berikutnya. |
| 04 Proyek | Nomor dibuat otomatis dan bisa disesuaikan. Kelola status, nilai, revisi, target, tautan hasil serta progres manual. Pekerjaan selesai wajib bertanggal aktual. Centang SOP terpisah dari progres ini. |
| 05 Produk & paket | 38 layanan dan 6 paket mengikuti sumber utama. Sunting draf, fitur, kategori, gambar lokal dan unggulan. Pengaturan paket, item dan status daftar dapat diubah. Catatan internal dikecualikan dari ekspor. |
| 06 Dokumen | Pilih proyek dan salah satu dari 11 templat. Lengkapi isian kurung siku. Simpan draf. Buat revisi baru untuk mempertahankan naskah lama. Dokumen Final dikunci pada antarmuka. Pilih Cetak / PDF dengan ukuran A4 dan nonaktifkan header/footer browser. Unduh teks juga tersedia. Tinjau draf perjanjian sebelum ditandatangani. |
| 07 Invoice & pembayaran | Simpan nilai dan tanggal jatuh tempo. Catat DP serta pelunasan terpisah. Tambahkan referensi dan berkas bukti. Klik riwayat pembayaran untuk membuat kuitansi atau mencatat koreksi. Koreksi mengecualikan penerimaan dari total. Revisi dokumen PDF terkait secara manual. |
| 08 Keuangan | Pilih bulan dan proyek. Penerimaan invoice sudah masuk ke kas. Tambahkan biaya atau pemasukan lain. Hasil kas adalah pemasukan diterima dikurangi pengeluaran yang dicatat. Tersedia grafik tahunan, Excel dan cetak PDF. |
| 09 Kalender | Pilih tanggal lalu Agenda. Jam menggunakan WIB. Tanda seru menunjukkan bentrok waktu dua agenda berjam. Target, tindak lanjut, garansi dan tagihan muncul dari data terkait. Pengingat muncul di aplikasi, tanpa push, SMS atau email otomatis. |
| 10 Berkas | Kaitkan file lokal atau tautan privat HTTPS dengan proyek. Isi file lokal maksimal 25 MB per file dan tetap di IndexedDB browser asal. Nama, tautan dan metadata ikut sinkronisasi. Browser yang dibersihkan dapat menghilangkan lampiran. Arsipkan aslinya terpisah. |
| 11 SOP | Pilih proyek untuk memuat checklist umum dan pengujian khusus layanan. Bila layanan diganti, periksa kembali centang yang direset. Cetak SOP bila diperlukan. |
| 12 Garansi & bantuan | Buat tiket, isi jenis, jatuh tempo, masa garansi, status dan riwayat penanganan. Lihat agenda tindak lanjut pada kalender. |
| 13 Promosi & mitra | Buka REFERENSI-MITRA.json dari ZIP dalam menu ini, periksa daftar dan simpan yang sesuai satu per satu. Dua belas referensi awal adalah hasil riset, bukan pelanggan. Cek ulang relevansi sebelum menghubungi. Gunakan agenda promosi 14 hari, template WhatsApp atau email dan caption. Pengiriman tetap manual. |
| 14 Laporan | Lihat minat vs pesanan, sumber, konversi, durasi, revisi, skor dan alasan batal. Pilih bulan atau semua waktu. Excel dan cetak PDF tersedia. |
| 15 Pengaturan | Kelola profil, logo kop surat maksimal 85 KB, awalan nomor, pengingat, visibilitas angka di ringkasan, impor dan ekspor JSON. Lihat 60 aktivitas terbaru. Gunakan tombol Keluar di bawah menu untuk mengakhiri sesi. |

## Menayangkan pembaruan katalog

Pilih **Ekspor publik**. Periksa teks dan gambar sebelum diterbitkan. Jangan menulis nominal pada bidang publik. Simpan berkas yang diunduh sebagai **src/data/publik.json** dan terbitkan ulang dengan alur Git yang sama. Untuk hosting manual jalankan build dan unggah isi dist. Draft Firestore tidak otomatis mengubah situs. Gambar lokal memakai path seperti /previews/booking.jpg. Jika menambah gambar, masukkan file ke public/previews. Produk yang disembunyikan dikeluarkan dari daftar, pilihan formulir dan paket yang terkait. Tindakan ini tidak mencabut akses langsung ke aset demo yang sudah publik. Identitas slug, rute, kode demo, terjemahan dan penambahan jenis produk baru tetap diatur di sumber.

## Data, privasi dan kuota

- Situs utama dan demo tidak membaca Firestore. Halaman kontak memeriksa konfigurasi statis, lalu memuat SDK Firebase dan mengirim satu dokumen saat formulir dikirim. Jika pengiriman belum terkonfirmasi, periksa kotak masuk sebelum mengulangi. Pengiriman yang tertunda bisa berhasil kemudian.
- Hanya admin terverifikasi yang berlangganan data bisnis. Selama dashboard terbuka, records dan inbox disinkronkan serta jurnal dibatasi ke 60 entri terbaru. Sesi baru, perubahan dan koneksi ulang dapat menambah pembacaan. Buka satu tab admin, pantau Usage dan arsipkan data secara berkala. Jika volume membesar, pertimbangkan pembatasan kueri per periode. Tidak ada Cloud Functions atau Firebase Storage.
- Akun Google lain dapat menyelesaikan autentikasi Google, tetapi Rules tetap harus menolak data mereka. Untuk mengganti pemilik, cek UID akun baru dan terbitkan ulang aturan dari akun yang berwenang. Jangan menyimpan kredensial, daftar peserta acara, master klien atau data kartu di catatan.
- Ekspor JSON berisi informasi privat tanpa enkripsi. Simpan di perangkat terlindungi, terpisah dari repo dan hosting. Buka Pengaturan → Impor JSON untuk memulihkan catatan yang ID-nya belum ada. Perubahan pada ID yang sudah ada tidak ditimpa. Impor menggunakan kelompok maksimal 70 catatan per transaksi. Bila terganggu, cek hasil lalu ulangi. Gunakan hanya file SRT tepercaya. Simpan salinan cadangan sebelum migrasi.
- Dari HTML lama pilih Panduan → Cadangkan JSON, kemudian impor dari admin. Proyek, data klien, centang dan agenda promosi dipindahkan. Dokumen yang dahulu hanya berada di tab, file, dan catatan biaya terpisah tidak dapat diambil otomatis.
- Server menolak pembaruan ketika versi catatan berubah. Tutup editor dan buka ulang untuk meninjau nilai terbaru. Hindari mengerjakan contoh latihan menggunakan data pribadi.
- Informasi harga publik tetap kosong. Dokumen yang dibagikan adalah tanggung jawab pemilik. Hasil kas internal mengikuti transaksi tercatat dan tidak mencakup kewajiban yang belum dicatat.

## Pengujian teknis tambahan

Jalankan npm test untuk uji logika dan npm run verify setelah build. Uji aturan opsional menggunakan emulator lokal di komputer dengan Java yang sesuai Firebase CLI, Node.js dan internet untuk pemasangan awal. Dari akar proyek jalankan:

```sh
npm install --prefix tests/firebase
npx firebase-tools emulators:exec --only firestore --project demo-srt-admin "node tests/firebase/rules.mjs"
```

Pengujian terpisah ini memakai UID tiruan dan emulator 127.0.0.1. Tidak ada akun Google sungguhan atau penagihan yang dibutuhkan untuk uji aturan lokal. Uji App Check dan Google login asli tetap dilakukan pada domain uji setelah konfigurasi.

