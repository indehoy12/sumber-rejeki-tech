import { serviceOptions, channels, now, number, id, catalog } from './model'
import { PHASE } from './kitdata'
import { T } from './documents'
export const defaults = {
  name: 'Sumber Rejeki Tech',
  prefix: 'SRT',
  email: 'sumberrejekitechofficial@gmail.com',
  phone: '+62 859 3141 8013',
  site: 'https://sumberrejekitech.web.id',
}
export function draft(kind, profile = {}, preset = {}) {
  const key = id(),
    day = now()
  const first = {
    project: {
      code: number(profile.prefix || 'SRT', key),
      start: day,
      status: 'Prospek',
      progress: 0,
      steps: [],
      service: 'umum',
      source: 'Website',
    },
    bill: { code: number('INV', key), date: day, payments: [], due: day },
    lead: { status: 'Baru', service: 'umum', source: 'WhatsApp' },
    payment: { date: day, method: 'Transfer' },
    money: { date: day, direction: 'Keluar' },
    event: { date: day, time: '09:00', end: '10:00', status: 'Terjadwal' },
    document: { code: number('BRF', key), date: day, status: 'Draf', revision: 1, template: '0' },
    client: { status: 'Aktif' },
    support: { start: day, status: 'Terbuka' },
    partner: { status: 'Belum dihubungi' },
    profile: { ...defaults, id: 'profile' },
  }[kind]
  return { kind, id: key, ...first, ...preset }
}
export function schema(r, of) {
  const choice = (kind) => of(kind).map((x) => [x.id, (x.code ? x.code + ' · ' : '') + x.name])
  const project = ['project', 'Proyek', choice('project')]
  const req = [...project, true]
  const name = ['name', 'Nama', 'text', true]
  const reach = ['reach', 'WhatsApp atau email', 'text', true, 160]
  const pic = ['pic', 'Penanggung jawab']
  const note = ['note', 'Catatan internal', 'area']
  const follow = ['next', 'Tindak lanjut', 'date']
  const service = ['service', 'Layanan atau paket', serviceOptions, true]
  const source = ['source', 'Asal prospek', channels, true]
  const link = ['link', 'Tautan HTTPS', 'url']
  const status = (list) => ['status', 'Status', list, true]
  const date = ['date', 'Tanggal', 'date', true]
  const money = ['amount', 'Nominal (Rp)', 'number', true, 99999999999999, 1]
  const code = ['code', 'Nomor', 'text', true, 60]
  const due = ['due', 'Jatuh tempo', 'date', true]
  const history = ['log', 'Tambah riwayat komunikasi', 'area']
  return (
    {
      lead: [
        name,
        ['org', 'Instansi'],
        reach,
        source,
        service,
        ['mode', 'Mode', 'text', false, 48],
        ['need', 'Kebutuhan', 'area', true, 2200],
        status(r.project ? ['Jadi proyek'] : ['Baru', 'Dihubungi', 'Menunggu', 'Ditutup']),
        follow,
        note,
        history,
      ],
      client: [
        ['name', 'Nama klien atau usaha', 'text', true],
        pic,
        reach,
        ['email', 'Email tambahan', 'email'],
        ['address', 'Alamat', 'area'],
        status(['Aktif', 'Nonaktif']),
        note,
        history,
      ],
      project: [
        ['name', 'Nama proyek', 'text', true],
        code,
        ['client', 'Klien', choice('client'), true],
        service,
        source,
        status(PHASE),
        ['start', 'Mulai', 'date'],
        ['target', 'Target tayang / acara', 'date'],
        ['progress', 'Progres (%)', 'number', true, 100],
        ['value', 'Nilai kesepakatan (Rp)', 'number', false, 99999999999999],
        ['goal', 'Kebutuhan', 'area'],
        ['scope', 'Hasil dan fitur yang disepakati', 'area'],
        ['limit', 'Di luar lingkup', 'area'],
        ['todo', 'Langkah selanjutnya'],
        follow,
        ['link', 'Hasil pekerjaan (HTTPS)', 'url'],
        ['revisions', 'Jumlah revisi', 'number', false, 9999],
        ['revisionNote', 'Tambah rincian revisi', 'area'],
        ['done', 'Selesai aktual', 'date', r.status === 'Selesai'],
        ['hours', 'Durasi kerja (jam)', 'number', false, 99999, 0, 0.25],
        ['score', 'Penilaian', ['1', '2', '3', '4', '5']],
        ['issue', 'Kendala / alasan batal', 'area'],
        ['learn', 'Perbaikan berikutnya', 'area'],
        note,
      ],
      product: [
        name,
        ...(r.items
          ? [
              ['prepare', 'Persiapan klien', 'area', true],
              ['items', 'Isi paket', 'multi'],
            ]
          : [
              ['category', 'Kategori', 'text', true],
              ['image', 'Gambar publik (path lokal)', 'text', true],
              ['highlights', 'Fitur tambahan untuk ditampilkan', 'area'],
              ['featured', 'Tampilkan di beranda', 'check'],
            ]),
        ['desc', 'Deskripsi publik', 'area', true],
        ['disabled', 'Sembunyikan dari daftar', 'check'],
        note,
      ],
      document: [
        req,
        ['template', 'Jenis dokumen', T.map((x, i) => [String(i), x[0]]), true],
        code,
        date,
        ['name', 'Judul', 'text', true],
        status(['Draf', 'Final']),
        ['body', 'Isi dokumen', 'area', true, 30000],
        ['sign', 'Tanda tangan', 'area'],
      ],
      bill: [req, code, ['name', 'Uraian jasa / termin', 'text', true], money, date, due, note],
      payment: [
        money,
        date,
        ['method', 'Metode', ['Transfer', 'Tunai', 'QRIS', 'Lainnya'], true],
        ['ref', 'Referensi transaksi'],
        ['file', 'Bukti dari menu Berkas', choice('file')],
        note,
      ],
      money: [
        ['name', 'Keterangan', 'text', true],
        project,
        ['direction', 'Arus', ['Masuk', 'Keluar'], true],
        [
          'category',
          'Kategori',
          [
            'Hosting',
            'Domain',
            'Perjalanan',
            'Perangkat',
            'Tenaga kerja',
            'Operasional',
            'Penerimaan lain',
            'Lainnya',
          ],
          true,
        ],
        money,
        date,
        note,
      ],
      event: [
        ['name', 'Agenda', 'text', true],
        project,
        [
          'category',
          'Jenis',
          ['Meeting', 'Gladi', 'Acara', 'Pemasangan', 'Perpanjangan', 'Deadline', 'Lainnya'],
          true,
        ],
        status(['Terjadwal', 'Selesai', 'Batal']),
        date,
        ['time', 'Mulai (WIB)', 'time', true],
        ['end', 'Selesai (WIB)', 'time', true],
        ['place', 'Lokasi'],
        note,
      ],
      file: [
        name,
        project,
        [
          'category',
          'Kategori',
          [
            'Logo',
            'Foto',
            'Video',
            'Materi',
            'Persetujuan',
            'Bukti bayar',
            'Hasil akhir',
            'Laporan',
            'Lainnya',
          ],
          true,
        ],
        link,
        note,
      ],
      support: [
        req,
        ['name', 'Judul tiket', 'text', true],
        ['category', 'Jenis', ['Bug', 'Keluhan', 'Garansi', 'Maintenance', 'Perpanjangan'], true],
        status(['Terbuka', 'Dikerjakan', 'Menunggu klien', 'Selesai', 'Ditutup']),
        ['start', 'Mulai', 'date'],
        ['warranty', 'Garansi berakhir', 'date'],
        ['due', 'Tindak lanjut', 'date'],
        ['note', 'Keluhan / lingkup', 'area'],
        ['log', 'Tambah riwayat penanganan', 'area'],
      ],
      partner: [
        name,
        ['segment', 'Kategori mitra'],
        pic,
        ['reach', 'WhatsApp atau email'],
        link,
        service,
        status(['Belum dihubungi', 'Dihubungi', 'Berminat', 'Menolak', 'Mitra']),
        follow,
        ['message', 'Pesan pendekatan', 'area'],
        history,
        note,
      ],
      profile: [
        ['name', 'Nama perusahaan', 'text', true],
        ['prefix', 'Awalan nomor proyek', 'text', true, 10],
        ['email', 'Email', 'email', true],
        ['phone', 'WhatsApp'],
        ['site', 'Alamat website', 'url'],
        ['address', 'Alamat kop surat', 'area'],
        ['bank', 'Rekening tujuan pembayaran', 'area'],
        ['signature', 'Penanda tangan'],
        ['remind', 'Pengingat (hari ke depan)', 'number', false, 90],
        ['hideMoney', 'Sembunyikan nominal di ringkasan', 'check'],
      ],
    }[r.kind] || []
  )
}
export const packageChoices = catalog.filter(
  (x) => !x.items && !['e-commerce', 'custom-app', 'redesign', 'maintenance'].includes(x.slug),
)
