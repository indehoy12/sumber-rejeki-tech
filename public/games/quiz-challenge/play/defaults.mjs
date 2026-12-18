// Format seed: category | question | correct choice | 3 distractors | explanation.
const seed=`Berhitung|Berapa hasil 8 × 7?|56|54|64|48|8 × 7 sama dengan 7 × 4 × 2.
Berhitung|Ada 24 stiker dibagi rata kepada 6 orang. Berapa stiker yang diterima tiap orang?|4|3|5|6|24 dibagi 6 sama dengan 4.
Berhitung|Berapa 25% dari 80?|20|10|15|40|25% sama dengan seperempat.
Berhitung|Angka berapa setelah 3, 6, 12, 24 jika setiap angka dikali dua?|48|36|30|42|24 dikali dua menghasilkan 48.
Berhitung|Pukul 14.45 ditambah 30 menit menjadi pukul berapa?|15.15|15.30|14.75|15.45|15 menit ke pukul 15.00, lalu tambah 15 menit lagi.
Berhitung|Satu buku seharga Rp4.000. Berapa kembalian dari Rp20.000 jika membeli 3 buku?|Rp8.000|Rp12.000|Rp6.000|Rp4.000|Tiga buku seharga Rp12.000.
Bahasa|Apa lawan kata “tinggi”?|Rendah|Lebar|Kecil|Luas|Tinggi dan rendah menyatakan ukuran yang berlawanan.
Bahasa|Kata mana yang merupakan kata kerja?|Berlari|Langit|Sepatu|Merah|Berlari menyatakan tindakan.
Bahasa|Apa arti kata “happy” dalam bahasa Indonesia?|Bahagia|Lelah|Haus|Takut|Happy berarti senang atau bahagia.
Bahasa|Apa sinonim kata “cepat”?|Lekas|Lambat|Tenang|Diam|Lekas juga berarti segera.
Bahasa|Apa tanda baca di akhir kalimat tanya?|Tanda tanya|Titik|Koma|Tanda seru|Kalimat tanya diakhiri dengan tanda tanya.
Bahasa|Kata mana yang penulisannya baku?|Aktivitas|Aktifitas|Aktivitaz|Aktipitas|Bentuk bakunya adalah aktivitas.
Sains|Air yang membeku berubah menjadi apa?|Es|Uap|Embun|Kabut|Pembekuan mengubah cairan menjadi padatan.
Sains|Planet tempat kita tinggal bernama apa?|Bumi|Mars|Venus|Merkurius|Bumi adalah planet ketiga dari Matahari.
Sains|Bagian tumbuhan mana yang biasanya menyerap air dari tanah?|Akar|Bunga|Buah|Biji|Akar menyerap air dan mineral dari tanah.
Sains|Organ tubuh mana yang memompa darah?|Jantung|Paru-paru|Lambung|Ginjal|Kontraksi jantung mengedarkan darah.
Sains|Apa nama satelit alami Bumi?|Bulan|Matahari|Saturnus|Jupiter|Bulan bergerak mengelilingi Bumi.
Sains|Alat apa yang digunakan untuk mengukur suhu?|Termometer|Kompas|Penggaris|Stopwatch|Termometer menunjukkan suhu.
Satwa|Hewan mana yang memiliki belalai panjang?|Gajah|Kuda|Jerapah|Zebra|Gajah dapat memakai belalainya untuk mengambil makanan.
Satwa|Ulat berubah menjadi kupu-kupu melalui tahap apa?|Kepompong|Kecebong|Anakan|Tunas|Tahap kepompong juga disebut pupa.
Satwa|Hewan mana yang termasuk mamalia laut?|Paus|Hiu|Gurita|Ubur-ubur|Paus bernapas dengan paru-paru dan menyusui anaknya.
Satwa|Berapa jumlah kaki laba-laba dewasa pada umumnya?|8|6|4|10|Laba-laba mempunyai empat pasang kaki.
Satwa|Burung mana yang bisa berenang tetapi tidak bisa terbang?|Penguin|Elang|Merpati|Burung gereja|Penguin menggunakan sayapnya untuk berenang.
Satwa|Hewan mana yang menghasilkan madu dari nektar?|Lebah madu|Capung|Belalang|Jangkrik|Lebah madu mengolah nektar bunga menjadi madu.
Teknologi|Perangkat apa yang biasa digunakan untuk mengetik di komputer?|Keyboard|Monitor|Speaker|Proyektor|Keyboard juga disebut papan ketik.
Teknologi|Ekstensi berkas mana yang biasanya menandakan gambar?|.png|.mp3|.txt|.wav|PNG adalah salah satu format gambar.
Teknologi|Apa fungsi umum pintasan Ctrl + C di Windows?|Menyalin|Menempel|Memotong|Mencetak|Ctrl + C menyalin pilihan ke papan klip.
Teknologi|Alat apa yang digunakan untuk mencetak dokumen ke kertas?|Printer|Pemindai|Mikrofon|Mouse|Printer mencetak salinan fisik dokumen.
Teknologi|Manakah aplikasi untuk membuka halaman web?|Browser|Kalkulator|Perekam suara|Kalender|Browser disebut juga peramban.
Teknologi|Angka apa saja yang digunakan dalam sistem bilangan biner?|0 dan 1|1 dan 2|0 sampai 7|0 sampai 9|Bilangan biner berbasis dua.
Indonesia|Apa warna bagian atas bendera Indonesia?|Merah|Putih|Kuning|Biru|Merah di atas dan putih di bawah.
Indonesia|Kapan Indonesia memperingati Hari Kemerdekaan?|17 Agustus|1 Juni|28 Oktober|10 November|Proklamasi Kemerdekaan dibacakan pada 17 Agustus 1945.
Indonesia|Apa nama mata uang Indonesia?|Rupiah|Ringgit|Baht|Yen|Rupiah disingkat Rp.
Indonesia|Apa judul lagu kebangsaan Indonesia?|Indonesia Raya|Hari Merdeka|Bagimu Negeri|Tanah Airku|Indonesia Raya diciptakan oleh W.R. Supratman.
Indonesia|Di pulau mana Kota Pekalongan berada?|Jawa|Sumatra|Bali|Sulawesi|Pekalongan terletak di pesisir utara Jawa Tengah.
Indonesia|Apa nama semboyan pada pita Garuda Pancasila?|Bhinneka Tunggal Ika|Tut Wuri Handayani|Merdeka Belajar|Indonesia Raya|Bhinneka Tunggal Ika berarti berbeda-beda tetapi tetap satu.`
export function bank(){
 return seed.split('\n').map((row,i)=>{
  const [category,text,correct,b,c,d,info]=row.split('|'),choices=[b,c,d],answer=(i*7+Math.floor(i/4))%4
  choices.splice(answer,0,correct)
  return {id:'srt-'+i,category,text,choices,answer,info,enabled:true}
 })
}
