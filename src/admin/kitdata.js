export const PHASE = [
  'Prospek',
  'Konsultasi',
  'Penawaran',
  'Disepakati',
  'Dikerjakan',
  'Uji klien',
  'Selesai',
  'Tidak lanjut',
]
export const CHANNEL = [
  'Rujukan',
  'WhatsApp',
  'Website',
  'Instagram',
  'TikTok',
  'Mitra EO/WO',
  'Riset lokal',
  'Lainnya',
]
export const SOP = [
  [
    'Konsultasi dan kebutuhan',
    'Penanggung jawab penjualan',
    'Simpan brief dan tentukan tindak lanjut.',
    [
      'Pastikan PIC, tujuan proyek, waktu, kota, volume dan perangkat. Minta satu contoh alur yang dianggap berhasil.',
      'Kirim demo yang sesuai. Catat selisih antara demo dan permintaan, termasuk fitur yang belum tersedia.',
      'Konfirmasi siapa yang menyediakan materi, data, izin publikasi, akun, perangkat dan penanggung jawab teknis.',
    ],
  ],
  [
    'Penawaran dan persetujuan',
    'Pemilik SRT',
    'Mulai produksi setelah persetujuan tertulis dan syarat mulai terpenuhi.',
    [
      'Sepakati keluaran dan batasnya. Pisahkan integrasi, domain, perpanjangan hosting, jam operator, transportasi dan perangkat.',
      'Isi nilai serta termin secara privat. Catat persetujuan, ketentuan revisi, perubahan jadwal, pembatalan dan hak penggunaan kode.',
      'Cocokkan pembayaran awal dengan catatan penerimaan. Terbitkan kuitansi hanya untuk dana yang benar-benar diterima.',
    ],
  ],
  [
    'Penyiapan proyek',
    'Teknisi',
    'Siapkan salinan kerja dan alamat uji privat.',
    [
      'Buat folder per klien dengan brief, materi, pengerjaan, hasil uji, dan serah terima. Pertahankan master bersih.',
      'Ganti identitas contoh. Pisahkan akun dan data uji dari data acara. Tentukan hak akses, tujuan pengumpulan dan jadwal penghapusan.',
      'Simpan rahasia hanya di konfigurasi server. Jangan masukkan kata sandi ke catatan ini atau ke paket publik. Siapkan cadangan dan uji pemulihan.',
    ],
  ],
  [
    'Pengujian dan persetujuan tayang',
    'Teknisi dan PIC klien',
    'Simpan bukti uji dan izin tayang. Bila alur utama gagal, tunda peluncuran.',
    [
      'Uji dari Android, iPhone dan laptop yang tersedia. Coba dua perangkat bersamaan, koneksi terputus dan pengiriman ganda.',
      'Uji akun sesuai peran, formulir kosong, data salah dan ekspor. Hapus entri contoh dari lingkungan yang akan dipakai.',
      'PIC menyetujui hasil dan jadwal aktivasi secara tertulis. Catat perubahan tambahan dalam formulir perubahan.',
    ],
  ],
  [
    'Operasional dan gangguan',
    'Operator',
    'Tentukan jalur komunikasi dan batas keputusan saat layanan terganggu.',
    [
      'Catat versi, kontak PIC, waktu aktivasi, cadangan daya dan jaringan. Sebelum tayang, pastikan petugas memahami prosedur manual.',
      'Jika alur terhenti, hentikan transaksi berisiko ganda, catat waktu dan kode referensi. Laporkan dampak dan jam pembaruan berikutnya kepada PIC.',
      'Gunakan catatan manual bernomor atau versi yang sudah diuji. Cocokkan data sebelum masuk kembali. Saat ada dugaan kebocoran, batasi akses dan eskalasi segera.',
    ],
  ],
  [
    'Serah terima dan evaluasi',
    'Pemilik SRT dan PIC klien',
    'Tutup tugas hanya setelah hasil diterima dan kewajiban tersisa tercatat.',
    [
      'Ekspor laporan, kirim panduan dan akses lewat kanal terpisah. Minta klien mengecek akses. Jangan serahkan seluruh arsip master.',
      'Catat BAST, sisa pekerjaan, layanan lanjutan dan bukti pelunasan. Cabut akses sementara, ikuti jadwal retensi dan dokumentasikan penghapusan.',
      'Minta penilaian, catat waktu kerja, revisi dan kendala. Minta izin terpisah sebelum menampilkan logo, foto atau testimoni.',
    ],
  ],
]
export const QA = {
  Website: [
    'Uji tautan WhatsApp, alamat email, navigasi, ponsel, gambar, HTTPS dan halaman yang dimuat ulang. Periksa teks contoh dan judul halaman.',
    'Kirim formulir fiktif ke akun uji. Untuk booking coba dua pemesanan pada jam dan ruang sama, lalu bandingkan jam yang sama di ruang lain.',
    'Serahkan pengelolaan domain, jadwal perpanjangan, cara mengubah konten dan prosedur pemulihan versi sebelumnya.',
  ],
  Event: [
    'Sebelum hari H, cocokkan zona waktu, kuota, pintu masuk, jumlah petugas dan volume puncak. Latih pencarian manual jika QR tidak terbaca.',
    'Uji QR yang sama dari dua perangkat. Untuk tiket uji sandbox, notifikasi ganda, kedaluwarsa dan pembatalan. Untuk RSVP cek kuota rombongan serta tautan pribadi.',
    'Sebelum pintu dibuka, pastikan jaringan cadangan, daftar tamu terbatas dan PIC eskalasi tersedia. Rekonsiliasi data manual sebelum menutup acara.',
  ],
  Game: [
    'Pilih satu sistem pencatatan stok per booth. Sesuaikan mode dan durasi. Uji kontrol layar sentuh, orientasi, audio, kabel TV dan tampilan penuh.',
    'Coba menang, kalah, habis waktu, hadiah habis dan penukaran ganda. Lakukan simulasi tanpa mengurangi stok riil. Pastikan PIN hanya diketahui operator.',
    'Gladi sebelum buka. Catat stok awal dan akhir bersama PIC serta ekspor hasil. Jangan gabungkan catatan SQLite dan cloud tanpa rekonsiliasi.',
  ],
}
export const WA = [
  [
    'Balasan awal',
    'Halo [PIC], terima kasih sudah menghubungi Sumber Rejeki Tech. Agar kami bisa memilih demo yang tepat, boleh dibantu dengan tujuan proyek, tanggal yang ditargetkan dan perkiraan pengguna atau tamu?',
  ],
  [
    'Kebutuhan acara',
    'Untuk [LAYANAN], boleh kami tahu lokasi, jadwal, jumlah tamu, pintu masuk, perangkat yang tersedia dan siapa yang bertugas saat acara? Jika perangkat atau operator perlu kami sediakan, mohon informasikan juga.',
  ],
  [
    'Kebutuhan website',
    'Apa tindakan utama yang diharapkan dari pengunjung? Apakah materi, logo, foto dan domain sudah tersedia? Mohon sertakan contoh tampilan dan target tayang bila ada.',
  ],
  [
    'Kebutuhan game',
    'Game akan dimainkan di booth atau panggung? Mohon info perangkat, sistem giliran, hadiah dan durasi. Kami bisa menunjukkan alur bermain dan cara petugas memeriksa hasil.',
  ],
  [
    'Kirim demo setelah ada minat',
    'Halo [PIC], berikut contoh alur untuk [LAYANAN]. [LINK] Gunakan data contoh saat mencoba. Bagian mana yang perlu disesuaikan untuk kebutuhan [KLIEN]?',
  ],
  [
    'Kirim penawaran',
    'Halo [PIC], kami lampirkan penawaran [ID] untuk [LAYANAN]. Mohon cek lingkup, jadwal, materi yang perlu disediakan, dan ketentuan pengerjaan. Jika sesuai, mohon konfirmasi tertulis sebelum kami menjadwalkan pekerjaan.',
  ],
  [
    'Tindak lanjut',
    'Halo [PIC], apakah contoh untuk [LAYANAN] sudah sesuai? Bila masih ada yang ingin dibahas, kami bisa menjadwalkan percakapan singkat. Jika belum dibutuhkan, kami akan menutup tindak lanjut ini.',
  ],
  [
    'Konfirmasi mulai',
    'Terima kasih, [PIC]. Persyaratan mulai untuk [ID] sudah kami verifikasi. Kami akan mengirim versi uji sesuai jadwal. Mohon kumpulkan masukan dari tim melalui satu PIC.',
  ],
  [
    'Ajakan uji',
    'Halo [PIC], versi uji [LAYANAN] sudah tersedia. Mohon cek alur utama dan kirim satu daftar masukan, disertai langkah serta tangkapan layar tanpa data pribadi. Akses uji disampaikan terpisah.',
  ],
  [
    'Laporan kendala',
    'Halo [PIC], kami sedang menangani [kendala] sejak [jam]. Dampak saat ini [dampak]. Sementara itu mohon gunakan [alur cadangan]. Kami akan memberi pembaruan pada [waktu] melalui kanal ini.',
  ],
  [
    'Serah terima',
    'Halo [PIC], hasil [ID] dan panduan sudah disiapkan. Mohon cek akses, keluaran dan catatan serah terima. Kami akan menutup pekerjaan setelah ada konfirmasi penerimaan.',
  ],
  [
    'Umpan balik',
    'Terima kasih, [PIC]. Dari skala 1 sampai 5, bagaimana pengalaman tim menggunakan [LAYANAN]? Apa satu hal yang paling membantu dan satu hal yang perlu kami perbaiki? Kami akan meminta izin terpisah bila ingin menampilkan ulasan.',
  ],
]
export const SCHEDULE = [
  'Terbitkan desain 01. Pasang tautan galeri di bio.',
  'Periksa dua usaha batik. Pilih pendekatan personal yang paling relevan.',
  'Terbitkan desain 03. Buat polling tentang jadwal pelanggan yang bentrok.',
  'Rekam alur booking di ponsel. Balas hanya permintaan yang masuk.',
  'Terbitkan desain 05. Tunjukkan alur RSVP dan satu pendamping.',
  'Pilih dua WO. Periksa kanal bisnis dan siapkan pesan perkenalan.',
  'Terbitkan desain 07. Tinjau prospek dan sumber pertanyaan minggu pertama.',
  'Pilih satu EO dan satu venue. Siapkan demonstrasi dari registrasi sampai laporan.',
  'Rekam uji pemindaian ganda dengan data fiktif. Cek ulang pesan masuk.',
  'Terbitkan desain 10. Jelaskan kebutuhan kamera dan akses foto.',
  'Tinjau prospek yang sudah merespons. Sepakati jam konsultasi bila diminta.',
  'Terbitkan desain 12 dan video Stop The Timer. Ajak pengunjung mencoba demo.',
  'Tindak lanjuti satu kali pada waktu yang disepakati. Hormati permintaan untuk berhenti.',
  'Buka Evaluasi. Bandingkan kanal, pesanan dan kendala. Pilih satu eksperimen berikutnya.',
]
