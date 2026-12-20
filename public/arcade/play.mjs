import { snapshot } from './device.mjs'
import qr from './qr.mjs'
// Public sample. The state lives only for this tab and never reaches the event backend.
import { modes } from './modes.mjs'
export let state
export const lan = false,
  assetURLs = {},
  asset = () => '',
  now = () => Date.now()
export const timer = (sec) =>
  [Math.floor(sec / 60), Math.floor(sec % 60)].map((v) => String(v).padStart(2, '0')).join(':')
export const esc = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
export const reason = {
  win: 'Menang',
  timeout: 'Target belum tercapai',
  goal: 'Di bawah target',
  limit: 'Batas salah',
  stop: 'Dihentikan',
  idle: 'Ditinggalkan',
  exit: 'Keluar',
  restart: 'Diulang',
}
const claimed = new Set()
let E, s, listener, last, toastId, modal, controls, game
export function toast(message) {
  const box = document.getElementById('toast')
  box.textContent = message
  box.hidden = false
  clearTimeout(toastId)
  toastId = setTimeout(() => (box.hidden = true), 3000)
}
function render(force = false) {
  if (!force && last === s.rev) return
  last = s.rev
  const prev = state
  state = snapshot(E.project(s, Date.now(), false, true))
  listener(state, force ? null : prev)
  const stage = s.policy.format?.kind === 'stage'
  controls.innerHTML = stage
    ? s.phase === 'ready'
      ? '<button id="cue">Mulai sebagai MC</button>'
      : s.phase === 'result'
        ? '<button id="againStage">Giliran berikutnya</button>'
        : E.active(s)
          ? '<button id="pauseStage">' + (s.phase === 'paused' ? 'Lanjut' : 'Jeda') + '</button>'
          : ''
    : ''
  if (s.phase === 'result' && s.g.code) {
    const panel = document.querySelector('.coupon,.ticket,.voucher')
    if (panel && !panel.querySelector('.mock')) {
      const token = 'SRT-DEMO-' + String(s.g.id).slice(-8).toUpperCase()
      const code = qr(0, 'M')
      code.addData(token)
      code.make()
      panel.innerHTML =
        '<div class="mock no-i18n"><div class="mockCode">' +
        code.createSvgTag(4, 16) +
        '</div><div><b>Simulasi · ' +
        esc(s.g.prize) +
        '</b><code>' +
        esc(token) +
        '</code><small>Foto QR lalu tunjukkan ke panitia. Khusus contoh, tanpa hadiah asli.</small><button id="useSample">Simulasikan penukaran</button></div></div>'
      const btn = panel.querySelector('button')
      function used() {
        btn.disabled = true
        btn.textContent = 'Sudah ditukar · simulasi'
        panel.querySelector('.mockCode').hidden = true
      }
      if (claimed.has(token)) used()
      btn.onclick = () => {
        claimed.add(token)
        used()
      }
    }
  }
}
function selectMode(kind, level, target = 0) {
  s = E.initial()
  s.c.first = level
  const fmt = {
    kind,
    teams: ['Merah', 'Biru'],
    slots: 2,
    cap: ['registration', 'competition', 'mission', 'team'].includes(kind) ? 3 : 0,
    route: 'SRT-DEMO',
    target,
    issuer: 'SRT Demo',
    contact: false,
    board: kind === 'challenge',
  }
  E.act(
    s,
    { type: 'policy', policy: { ...E.options(s), autoPause: false }, configRev: s.configRev, format: fmt },
    true,
  )
  s.look = { ...E.branding(s), attract: 0 }
  s.c.brand = 'Sumber Rejeki Tech'
  s.c.auto = 0
  render(true)
}
export async function dispatch(type, data = {}) {
  if (type === 'pulse') return true
  try {
    if (
      ![
        'start',
        'ready',
        'home',
        'restart',
        'pause',
        'resume',
        'move',
        'place',
        'flip',
        'drop',
        'aim',
        'answer',
        'numbers',
        'hint',
        'view',
        'return',
        'tidy',
        'guides',
      ].includes(type)
    )
      return false
    const when = Date.now()
    E.advance(s, when)
    E.act(s, { type, id: s.g?.id, ...data }, false, when)
    render()
    return true
  } catch (error) {
    toast(error.message)
    render()
    return false
  }
}
function openPrefs() {
  modal.innerHTML = `<form method="dialog"><header><b>Pengaturan demo</b><button value="close" formnovalidate aria-label="Tutup">×</button></header><p>Pengaturan dan skor hanya berlaku di demo ini. Gunakan nama dan ID fiktif, misalnya SRT01.</p>
 <label>Mode acara<select name="mode">${modes.map(([k, n]) => '<option value="' + k + '" ' + (s.policy.format.kind === k ? 'selected' : '') + '>' + esc(n) + '</option>').join('')}</select></label><p id="memo"></p>
 <label>Level<select name="level">${s.c.levels.map((l, i) => '<option value="' + i + '" ' + (s.c.first === i ? 'selected' : '') + '>' + esc(l.name) + '</option>').join('')}</select></label>
 <label id="targetLabel">Minimum poin tambahan<input type="number" name="target" min="0" max="${game.id === 8 ? 1000 : 99999}" value="${s.policy.format.target || 0}"></label>
 <p>Terapkan untuk mengulang simulasi dan mengosongkan hasil demo.</p><button class="startDemo" value="set">Terapkan &amp; kembali</button><a href="/contact?produk=${game.slug}">Konsultasikan game ini ↗</a></form>`
  const form = modal.querySelector('form'),
    field = form.elements.mode
  const hint = () => {
    modal.querySelector('#memo').textContent =
      modes.find((x) => x[0] === field.value)[2] +
      ({
        team: ' Ada dua tim, masing-masing dua pemain.',
        stage: ' Masukkan nama, lalu tekan Mulai sebagai MC.',
        mission: ' Di demo ini hanya pos game ini yang dicatat.',
        redeem: ' Voucher hanya simulasi.',
      }[field.value] || '')
    modal.querySelector('#targetLabel').hidden = field.value !== 'challenge'
    form.elements.target.disabled = field.value !== 'challenge'
  }
  field.onchange = hint
  hint()
  form.onsubmit = (e) => {
    if (e.submitter.value === 'set') {
      e.preventDefault()
      modal.close()
      selectMode(field.value, +form.elements.level.value, +form.elements.target.value)
    }
  }
  modal.showModal()
}
export async function start(engine, profile, fn) {
  E = engine
  game = profile
  listener = fn
  modal = document.createElement('dialog')
  modal.id = 'tryMode'
  controls = document.createElement('div')
  controls.id = 'stageControls'
  document.body.append(modal, controls)
  controls.onclick = (e) => {
    if (e.target.tagName !== 'BUTTON') return
    try {
      const action =
        e.target.id === 'cue'
          ? { type: 'start', name: s.g.name, index: s.c.first }
          : e.target.id === 'pauseStage'
            ? { type: s.phase === 'paused' ? 'resume' : 'pause', id: s.g.id }
            : { type: 'home', id: s.g.id }
      E.act(s, action, true)
      render()
    } catch (err) {
      toast(err.message)
    }
  }
  for (const ev of ['keydown', 'pointerdown']) modal.addEventListener(ev, (e) => e.stopPropagation())
  document.addEventListener(
    'click',
    (e) => {
      if (e.target.closest('#setupDemo')) {
        e.preventDefault()
        openPrefs()
      }
    },
    true,
  )
  const requested = new URLSearchParams(location.search).get('mode')
  selectMode(modes.some((m) => m[0] === requested) ? requested : 'free', E.initial().c.first)
  document.dispatchEvent(new Event('srt-ready'))
  setInterval(() => {
    if (s.g) {
      E.advance(s)
      render()
    }
  }, 50)
  if (location.hash === '#atur') openPrefs()
}
