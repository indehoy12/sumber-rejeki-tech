// Used by both the source modules and their static builds.
function setupTour() {
  const journeys = {
    'event-registration': [
      ['event','Atur acara','Periksa informasi acara, kategori tiket, dan isian formulir.'],
      ['register','Daftarkan peserta','Gunakan nama contoh. Simpan kode pada tiket digital.'],
      ['participants','Cari peserta dan tiket','Buka data pendaftar untuk melihat kode QR atau detail tiket.'],
      ['scan','Coba check-in','Validasi kode lalu coba sekali lagi untuk melihat pencegahan tiket ganda.'],
      ['overview','Pantau kehadiran','Bandingkan jumlah pendaftar dan peserta yang sudah hadir.'],
      ['reports','Buka laporan','Periksa rekap dan pilihan ekspor untuk panitia.']
    ],
    'digital-guest-book': [
      ['isi','Isi buku tamu','Masukkan identitas fiktif, buat tanda tangan, dan tulis ucapan.'],
      ['pad','Coba papan tanda tangan','Buat coretan dengan jari atau mouse lalu periksa hasilnya.'],
      ['kiosk','Buka mode penerima tamu','Coba alur pengisian bergantian di perangkat meja depan.'],
      ['app','Pantau ringkasan','Lihat jumlah dan kategori tamu yang datang.'],
      ['app/tamu','Periksa entri','Cari nama lalu buka detail pesan dan tanda tangan.'],
      ['app/laporan','Rekap kunjungan','Pilih data yang dibutuhkan lalu coba ekspor laporan.']
    ],
    'event-dashboard': [
      ['overview','Kenali acara','Periksa penanggung jawab, jadwal, dan lokasi acara.'],
      ['planning','Siapkan pekerjaan','Pilih target dan ubah progres persiapan.'],
      ['timeline','Lihat lini waktu','Periksa urutan pekerjaan menjelang hari acara.'],
      ['rundown','Susun agenda','Ubah susunan sesi dan waktu pelaksanaan.'],
      ['checklist','Periksa kesiapan','Tandai pekerjaan operasional yang sudah selesai.'],
      ['participants','Pantau peserta','Periksa rekap kehadiran per kategori.'],
      ['live','Pantau pelaksanaan','Cari sesi berjalan dan aktivitas yang perlu ditangani.'],
      ['dashboard','Baca ringkasan','Periksa dampak perubahan pada indikator acara.'],
      ['reports','Laporan acara','Tinjau hasil akhir dan unduh rekap yang tersedia.']
    ],
    'invitation-rsvp': [
      ['editor','Rancang undangan','Pilih tampilan, isi detail acara, lalu tinjau hasilnya.'],
      ['guests','Siapkan daftar tamu','Pilih tamu contoh dan periksa jumlah undangan.'],
      ['share','Siapkan pesan personal','Tinjau tautan dan isi pesan untuk penerima.'],
      ['rsvp','Jawab sebagai tamu','Konfirmasi kehadiran, pendamping, dan ucapan.'],
      ['analytics','Lihat rekap','Bandingkan respons tamu untuk memperkirakan jumlah kursi.'],
      ['dashboard','Periksa ringkasan','Kembali ke panel penyelenggara untuk meninjau progres.']
    ],
    'ticketing-system': [
      ['organizer/categories','Atur kategori tiket','Tinjau harga dan kuota sebagai penyelenggara.'],
      ['buyer','Pesan sebagai pembeli','Pilih acara dan tiket, isi data fiktif lalu simulasikan pembayaran.'],
      ['buyer/orders','Periksa pesanan','Buka rincian pembelian dan cari kode tiket.'],
      ['organizer/payments','Tinjau pembayaran','Periksa daftar transaksi dari sisi penyelenggara.'],
      ['organizer/attendees','Cari pemegang tiket','Lihat data pengunjung sebelum validasi.'],
      ['checkin','Validasi di pintu','Masukkan kode tiket contoh. Ulangi untuk menguji tiket ganda.'],
      ['organizer/reports','Lihat laporan','Bandingkan penjualan dan kehadiran di panel penyelenggara.']
    ]
  }
  const {id,label}=document.body.dataset
  const routes=journeys[id]
  const button=document.querySelector('#tipsDemo')
  if (!routes || !button) return
  const tour=document.createElement('dialog')
  tour.id='srtTour'
  tour.setAttribute('aria-label','Panduan '+label)
  document.body.append(tour)
  const visited=new Set()
  const hash=path=>'#'+(id==='event-dashboard'?'':'/')+path
  const activePath=path=>location.hash.split('?')[0]===hash(path)||
    (path==='buyer'&&location.hash.startsWith('#/buyer/event/'))
  function track(){
    const current=routes.findIndex(([path])=>activePath(path))
    if(current>=0)visited.add(current)
    button.textContent=visited.size?'Panduan · '+visited.size+'/'+routes.length:'Panduan'
  }
  track()
  window.addEventListener('hashchange',track)
  button.onclick=()=>{
    tour.innerHTML='<header><h2></h2><button type="button">Tutup</button></header><p>Pilih tahap yang ingin dicoba. Gunakan data fiktif. Perubahan hanya berlaku di sesi ini.</p><nav aria-label="Tahap demo"></nav>'
    tour.querySelector('h2').textContent=label
    tour.querySelector('button').onclick=()=>tour.close()
    routes.forEach(([path,title,body],i)=>{
      const a=document.createElement('a')
      a.href=hash(path)
      const active=activePath(path)
      if(active)a.setAttribute('aria-current','page')
      a.innerHTML='<span>'+String(i+1).padStart(2,'0')+'</span><div><b>'+title+'</b><small>'+(active?'Di sini':visited.has(i)?'Dibuka':'')+'</small><p>'+body+'</p></div>'
      a.onclick=()=>{tour.close();window.scrollTo(0,0)}
      tour.querySelector('nav').append(a)
    })
    tour.showModal()
    tour.scrollTop=0
  }
}
if(!document.querySelector('#tipsDemo') && document.readyState!=='complete') document.addEventListener('DOMContentLoaded',setupTour,{once:true})
else queueMicrotask(setupTour)
