# Sumber Rejeki Tech

> Untuk setup admin, buka SETUP-FIREBASE.html di browser dan ikuti delapan langkah. Lihat PANDUAN-ADMIN.md untuk 15 modul. Semua data admin tetap privat. Untuk uji lokal sebelum konfigurasi, gunakan npm ci lalu npm run latihan.

Situs pemasaran dan galeri interaktif untuk tiga kelompok layanan. Semua demo dibuka melalui alamat internal. Pengunjung dapat mencoba alur dan menghubungi SRT dengan pilihan produk yang sudah terisi.

## Cek cepat setelah ekstrak

Buka folder `sumber-rejeki-tech` di VS Code. Gunakan Node.js 24, lalu buka terminal dan jalankan `npm run lihat`. Buka alamat yang dicetak di terminal. Pratinjau memakai folder `dist` bawaan tanpa perlu memasang dependensi. Hentikan dengan Ctrl+C. Perintah ini hanya menampilkan hasil build terakhir. Gunakan `npm run dev` untuk melihat perubahan kode selama mengedit.

Semua kode dan hasil tayang berada di satu proyek. Hanya isi `dist` yang digunakan untuk unggahan manual ke hosting statis. Folder `public` merupakan aset sumber. Folder `public/demo/event` dibuat ulang saat dev dan build. Simpan perubahan pada lima demo asli di `modules`. Folder riwayat Git dan dependensi lokal tidak disertakan.

## Tampilan situs statis

- Judul beranda memenuhi satu layar. Tekan panah di bagian bawah atau gulir untuk melihat tiga demo pilihan. Foto berpindah setiap 6 detik saat terlihat. Tombol jeda tersedia. Jika perangkat membatasi animasi, putar otomatis dimatikan secara bawaan. Gunakan tombol panah, usap foto di ponsel, atau tekan tombol panah pada keyboard saat fokus berada di panel demo.
- Di halaman kategori dan Galeri Demo, pilih susunan gambar atau daftar. Pilihan tersimpan selama tab terbuka.
- Setiap game memiliki menu ringkas dengan gambar arena, durasi, aturan serta akses pengaturan. Tema di dalam arena mengikuti permainan masing-masing.
- Berkas foto disertakan di folder `public/studio/`. Foto adalah ilustrasi untuk contoh produk. Rincian sumber dan fotografer ada di `public/licenses/photography.txt`. Foto tidak menyatakan hubungan kerja dengan pemilik merek atau acara yang terlihat.
- Ubah pilihan unggulan pada `showcase` di `src/Portal.jsx`. Untuk mengganti foto layanan, ubah `sitePhotos` di `src/Website.jsx`. Jalankan kembali build setelah perubahan.
- Data judul dan petunjuk pada menu permainan dibentuk otomatis dari katalog oleh `scripts/modules.mjs`. Pakai aset logo resmi di folder `public/brand/` untuk permainan dan `src/assets/` untuk navigasi.
- Format pratinjau arena memakai berkas `public/previews/<slug>-2.jpg`. Nama berkas ini juga dipakai oleh menu game. Pertahankan ukurannya dengan rasio 16 banding 10.

## Tentang paket ini

Gunakan salinan kerja terpisah. Untuk mengubah kode, pasang dependensi dengan `npm ci`. Hanya isi dist yang diterbitkan. Simpan arsip sumber secara privat.

- Di beranda, judul dan uraian masing-masing layanan tetap dapat diklik. Panah berulang dihilangkan. Kontrol navigasi dan label demo tetap tersedia.
- Di menu Panduan pada lima aplikasi acara, pilih tahap untuk langsung membuka layar terkait. Penghitung menunjukkan halaman yang sudah dibuka. Menutup atau memuat ulang halaman mengulang hitungan tur.
- Aplikasi contoh menggunakan data fiktif. Formulir, transaksi, nomor, jadwal, konfirmasi dan pembayaran simulasi tidak terhubung ke layanan produksi. Gunakan data contoh tanpa dokumen pribadi. Konsultasi SRT dan tautan komunikasi di luar simulasi tetap terpisah.
- Di bagian website, coba tombol perangkat. Lebar pratinjau mengikuti ruang yang tersedia di layar. Untuk melihat tampilan desktop penuh, gunakan laptop.
- Pasang dependensi ulang dengan `npm ci` di direktori sumber sebelum menjalankan Vite, terutama jika berganti sistem operasi. Perintah ini mengganti folder `node_modules` pada salinan kerja sesuai `package-lock.json`.

## Mengedit sumber di Windows dan VS Code

1. Ekstrak ZIP sumber ke folder biasa. Buka folder `sumber-rejeki-tech` yang berisi `package.json` melalui **File → Open Folder**.
2. Gunakan Node.js 22.12+ atau Node.js 24. Pilih **Terminal → New Terminal**. Internet diperlukan saat memasang dependensi.
3. Jalankan perintah berikut secara berurutan.

```powershell
npm ci
npm run dev
```

4. Tunggu lima demo selesai dibangun. Buka alamat **Local** yang dicetak Vite, biasanya `http://localhost:5173/`. Gunakan **Ctrl+C** untuk berhenti. Jika PowerShell memblokir npm.ps1, jalankan `npm.cmd ci` dan `npm.cmd run dev` atau gunakan terminal Command Prompt.
5. Uji ukuran ponsel di DevTools. Untuk kamera, gunakan localhost atau HTTPS dan beri izin saat diminta. Photobooth juga menerima JPG, PNG, atau WebP lokal.

Gunakan server Vite agar rute dan modul JavaScript terbaca dengan benar. Membuka index.html lewat klik ganda atau memakai Live Server untuk berkas sumber tidak menjalankan proses build React. Tidak memerlukan XAMPP atau MySQL.

## Menjelajahi situs

| Alamat | Isi |
| --- | --- |
| `/` | Beranda, tiga kelompok layanan, pilihan demo, FAQ, konsultasi |
| `/website` | 12 jasa dengan contoh website atau aplikasi dan pilihan lebar desktop, tablet, ponsel |
| `/event-wedding` | 11 sistem beserta langkah mencoba, fitur yang bisa dipesan, dan contoh alur acara |
| `/games` | 15 game, filter kategori, tujuan dan perkiraan durasi, sembilan mode permainan |
| `/portfolio` | Galeri 38 demo dan bagian proyek klien bila diisi di sumber |
| `/paket` | Enam paket yang terhubung ke formulir konsultasi dan draf WhatsApp |
| `/contact` | Konsultasi melalui WhatsApp dan formulir jika dikonfigurasi |
| `/admin` | Administrasi khusus pemilik. Tidak tampil pada menu publik atau sitemap |
| `/about`, `/faq`, `/terms`, `/privacy` | Informasi perusahaan dan layanan |

Lima demo dari arsip asli berada di `modules/`. Registrasi QR, buku tamu digital dan tanda tangan, dashboard acara, undangan RSVP, serta tiket memiliki halaman mandiri pada domain yang sama. Navigasi internal demo menggunakan tanda pagar. Tombol **Panduan** berisi petunjuk dan **Atur ulang** mengembalikan data contoh. Data disimpan per sesi tab.

Enam simulasi tambahan mencakup pengunjung, kru, photobooth, anggaran, vendor, dan inventaris. Dua belas contoh jasa website memakai merek fiktif. Data simulasi tambahan direset saat halaman dimuat kembali. Gunakan nama dan ID fiktif. Foto diproses di perangkat. Pembayaran, pengiriman undangan, dan pemesanan berlangsung sebagai simulasi.

## Contoh uji untuk presentasi

- **Website** — Buka E-Commerce, klik Coba demo, pilih lebar ponsel, buka produk, tambahkan ke keranjang, ubah jumlah, lalu selesaikan checkout contoh.
- **Event** — Buka Registrasi & QR Check-in, coba pendaftaran, cari peserta, lalu gunakan kode tiket untuk simulasi kehadiran. Coba tombol Atur ulang sesudah presentasi.
- **Wedding** — Buka Undangan & RSVP, edit isi undangan, pilih tamu contoh dan coba konfirmasi. Buku tamu dan photobooth merupakan demo terpisah.
- **Game** — Buka Lucky Wheel, pilih Tukar hadiah, lalu Mainkan. Gunakan nama fiktif bila diminta. Putar roda, tunggu hasil, lalu klik Simulasikan penukaran pada QR contoh. Di acara sebenarnya, peserta memfoto kode dan memperlihatkannya kepada panitia untuk validasi.
- **Konsultasi** — Pilih mode pada detail game, lalu klik Konsultasi. Periksa produk, mode, dan kontak. WhatsApp hanya membuka draf. Pengunjung mengirim sendiri pesannya.

Game mendukung demo main bebas, tukar hadiah, kompetisi, registrasi, panggung, tantangan, latihan, tim, dan misi booth. Buka tombol pengaturan pada menu game untuk mencoba level atau mengubah mode. Gunakan ID contoh seperti SRT01 bila diminta. Untuk mode panggung, klik Mulai sebagai MC setelah data dikirim.

Skor, status penukaran dan stok pada demo hanya untuk sesi permainan tersebut. QR berisi token contoh SRT-DEMO. Mode misi menampilkan satu pos. Untuk acara sungguhan gunakan instalasi privat per klien dan database masing-masing game, dengan validasi hadiah, konfigurasi operator, serta sinkronisasi antarperangkat. Jangan menggunakan situs pemasaran untuk menangani data peserta asli. Katalog memakai bahasa Indonesia dan Inggris. Sebagian petunjuk dan demo tetap berbahasa Indonesia.

## Uji sebelum publikasi

1. Dari `/games/penalty-kick/play/`, pilih Mulai Main. Ketuk ruang kosong di dalam gawang atau geser bola ke arah gawang. Sesudah animasi, periksa penghitung bola. Putar perangkat dan coba jeda. Jika halaman menampilkan tombol Coba lagi, periksa jaringan, jalur absolut dan respons modul `.mjs` di hosting. Pastikan modul disajikan sebagai JavaScript, bukan halaman HTML. Publikasikan isi build pada akar domain.
2. Coba aplikasi pemesanan. Pesan satu sesi esok hari, lalu buka riwayat. Batalkan dan periksa bahwa jam tersebut bisa dipilih lagi. Di demo toko, ubah varian dan jumlah, pilih pengiriman, lalu periksa subtotal dan total.
3. Daftarkan pengunjung lalu catat keluar. Di inventaris, pinjam beberapa unit atas nama berbeda dan lakukan pengembalian sebagian. Pastikan alat yang dipinjam tidak bisa langsung dihapus. Gunakan tab laporan dan ekspor CSV untuk mengecek data.
4. Di anggaran, catat satu pos pemasukan dan satu pengeluaran. Saldo kas adalah pemasukan aktual dikurangi biaya aktual. Pada vendor, ubah nilai pembayaran untuk mencoba cicilan. Di papan tugas, pilih judul untuk mengedit rincian dan memeriksa aktivitas.
5. Di photobooth, gunakan foto contoh atau file lokal. Kamera membutuhkan izin dan HTTPS atau localhost. Pilih kolase untuk menggabungkan hingga tiga foto. Coba Unduh PNG, kemudian hapus galeri. Kamera fisik dan hasil cetak perlu diperiksa pada perangkat tujuan.

## Konfigurasi website dan administrasi

- Dashboard privat /admin memakai Google Login, Firestore dan App Check. Situs publik memakai data statis. Edit katalog melalui ekspor publik di dashboard atau langsung di src/data.
- Tombol konsultasi membuka draf WhatsApp. Periksa nomor tujuan dan alamat email di `src/config/site.js`. Bila perlu, salin `.env.example` menjadi `.env.local` lalu sesuaikan sebelum menjalankan build. Semua variabel `VITE_` terbaca publik. Jangan memasukkan kredensial pribadi.
- Formulir website menggunakan Firebase jika public/srt-firebase.json telah diisi. Tanpa konfigurasi, kontak tersedia melalui WhatsApp. Panduan dan aturan Firebase disertakan di akar proyek.
- Atur waktu pergantian foto melalui `INTERVAL_MS` di `src/hooks/useShowcase.js`. Nilai awal 6000 milidetik. Skeleton mengikuti proses muat tanpa waktu tunggu buatan.
- Untuk mengganti situs lama, simpan cadangan dan gunakan folder proyek baru. Unggah seluruh hasil build sebagai satu versi agar berkas aplikasi lama tidak tertinggal. Jangan unggah ZIP sumber sebagai situs publik.

## Build dan Cloudflare Pages

```powershell
npm run lint
npm run build
npm run verify
npm run preview
```

- **Uji hasil build** dengan URL yang dicetak perintah preview, umumnya `http://localhost:4173/`. Cek tautan langsung, muat ulang, dan tombol kembali pada satu demo tiap kategori.
- **Upload manual** — Unggah isi folder `dist/` sesudah build berhasil, dengan `index.html` pada tingkat teratas. Gunakan alamat pratinjau sebelum mengganti domain aktif. Folder `dist` bawaan memakai WhatsApp hingga konfigurasi Firebase dan izin akses selesai. Untuk alur Workers yang ada, konfigurasi aset di `wrangler.jsonc` menunjuk ke `./dist`.
- **Integrasi Git** — Gunakan direktori yang berisi `package.json` sebagai root, `npm run build` sebagai perintah build dan `dist` sebagai output. Atur Node 22.12+ atau 24 dan variabel publik saat build. Jangan mengunggah `node_modules`, `.env.local` atau arsip proyek ke folder publik.
- **Domain** — Sesuaikan `VITE_SITE_URL` apabila memakai domain berbeda. Pratinjau dapat dijalankan di alamat lain. Alamat kanonis dan sitemap memakai domain utama.
- Pertahankan folder `brand`, `games`, `demo`, `arcade` dan `previews`. Tidak diperlukan server demo Netlify. Peta rute lama ada di `public/_redirects` dan `src/App.jsx`.

## Lokasi perubahan

| Lokasi | Kegunaan |
| --- | --- |
| `src/data/bundles.js` | Enam paket dan data produk di tiap paket |
| `src/data/library.js` | Nama, deskripsi, langkah, kategori, sembilan mode dan alamat contoh |
| `src/data/products.js` | Detail fitur asli 11 sistem acara |
| `src/Portal.jsx`, `src/srt.css` | Beranda, galeri, navigasi, katalog, halaman detail |
| `src/Try.jsx`, `src/try.css` | Kontrol demo dan photobooth |
| `src/Website.jsx`, `src/data/demoFeatures.js` | Contoh website, pilihan produk dan ringkasan fitur |
| `src/Operations.jsx`, `src/data/workflows.js` | Dashboard operasional dan data awal |
| `src/showroom.css` | Tampilan responsif, dialog, animasi dan cetak |
| `public/brand/tour.js`, `public/brand/tour.css` | Tahap panduan pada lima sistem acara melalui `modules/shell.js` |
| `src/Consult.jsx`, `src/config/site.js` | Kontak dan draf konsultasi WhatsApp |
| `modules/` | Kode sumber lima demo yang dikirim, navigasi dan gaya bersama |
| `public/games/`, `public/arcade/` | Arena demo, simulasi mode, ilustrasi, musik, QR |
| `public/previews/` | Gambar halaman dan video permainan yang dibuka saat diminta |
| `scripts/` | Build modul, metadata halaman, sitemap dan verifikasi |
| `public/licenses/` | Atribusi dependensi dan font |

Setelah mengedit sumber di `modules/`, jalankan `npm run demos` lalu muat ulang. Build dan dev juga menjalankannya otomatis. Sesuaikan `public/arcade/modes.mjs` apabila mengubah definisi mode di katalog. Untuk menambah produk, perbarui juga pengujian jumlah produk.


## Catatan pengujian

Versi bawaan berhasil dibangun di Node.js 24 dengan Vite 8.4.4 yang tersedia secara lokal. Berkas pengunci dependensi asli tetap menggunakan Vite 8.3.8. Validasi simulasi `npm ci` berhasil. Instalasi dari nol membutuhkan akses ke repositori paket dan belum diuji penuh. Periksa penerimaan formulir dan perangkat nyata sebelum mengganti rilis aktif.
