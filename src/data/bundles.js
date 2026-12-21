import edits from './publik.json' with {type:'json'}
import { lookup } from './library.js'
export const bundles = [
  [
    "usaha",
    "Profil & Katalog",
    "Business catalogue",
    "UMKM dan produsen",
    "Small businesses",
    "Perkenalkan usaha, tampilkan variasi produk, lalu arahkan calon pembeli ke permintaan penawaran.",
    "Present your business and product variants, then collect quote requests.",
    [
      "company-profile",
      "product-catalog"
    ],
    "Logo, profil singkat, foto, varian dan kontak penjualan.",
    "Logo, profile, photos, variants and sales contact."
  ],
  [
    "reservasi",
    "Promosi & Reservasi",
    "Campaign & booking",
    "Studio dan jasa profesional",
    "Studios and professional services",
    "Tautkan halaman promosi ke pemesanan. Pelanggan memilih layanan, ruang atau petugas, lalu menyimpan bukti reservasi.",
    "Connect a campaign page to booking by service, resource and time, with a booking receipt.",
    [
      "landing-page",
      "booking"
    ],
    "Jadwal, durasi layanan, hari libur dan daftar ruang atau petugas.",
    "Schedules, service durations, holidays and rooms or staff."
  ],
  [
    "wedding",
    "Undangan & Buku Tamu",
    "Invitations & guest book",
    "Pasangan dan wedding organizer",
    "Couples and wedding planners",
    "Kirim tautan undangan pribadi dan pantau RSVP. Saat resepsi, tamu dapat meninggalkan pesan dan tanda tangan di buku tamu.",
    "Share invitations and follow replies. Guests can leave a message and signature at the reception.",
    [
      "invitation-rsvp",
      "digital-guest-book"
    ],
    "Daftar undangan, batas pendamping, susunan acara dan lokasi.",
    "Guest list, companion limits, schedule and venue."
  ],
  [
    "seminar",
    "Registrasi & Kendali Acara",
    "Registration & stage desk",
    "Seminar dan konferensi",
    "Seminars and conferences",
    "Gunakan QR di pintu masuk, pantau susunan acara dan bagikan tugas kepada kru.",
    "Check guests in by QR, follow the programme and assign crew tasks.",
    [
      "event-registration",
      "event-dashboard",
      "crew-management"
    ],
    "Jumlah peserta, kategori tiket masuk, akses petugas dan rundown.",
    "Attendance estimate, entry categories, staff roles and schedule."
  ],
  [
    "festival",
    "Tiket & Photobooth",
    "Ticketing & photo booth",
    "Festival dan konser",
    "Festivals and concerts",
    "Mulai dari pemesanan tiket hingga pemeriksaan QR. Pengunjung bisa membuat suvenir foto di area terpisah.",
    "Handle ticket orders and QR entry. Visitors can make a photo keepsake at a separate station.",
    [
      "ticketing-system",
      "event-photobooth"
    ],
    "Kuota, kanal pembayaran, aturan masuk, kamera dan desain bingkai.",
    "Ticket allocation, payment provider, entry rules, camera and frame design."
  ],
  [
    "booth",
    "Game Booth",
    "Interactive booth",
    "Pameran dan aktivasi merek",
    "Exhibitions and brand events",
    "Pilih satu game utama untuk sesi singkat. Tentukan mode bermain, cara bergantian dan aturan hadiah bersama tim.",
    "Choose one short game, a play mode, rotation and prize rules for your booth.",
    [
      "stop-the-timer",
      "penalty-kick",
      "lucky-wheel"
    ],
    "Ukuran layar, perangkat kontrol, durasi acara dan kuota hadiah.",
    "Screen size, controls, event duration and prize limits."
  ]
]
.map(([slug,name,en,audience,audienceEn,desc,descEn,items,prepare,prepareEn])=>({slug,name,en,audience,audienceEn,desc,descEn,items,prepare,prepareEn}))

for(const b of bundles){
 const edit=edits['paket-'+b.slug]
 if(edit)for(const key of ['name','desc','prepare','items','disabled']) if(edit[key])b[key]=edit[key]
}
export const available=bundles.filter(b=>!b.disabled && b.items.every(slug=>lookup(slug)&&!lookup(slug).disabled))
