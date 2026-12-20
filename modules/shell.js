import '@fontsource-variable/inter'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource/caveat/600.css'
import '@fontsource/fraunces/600.css'
import './shell.css'
import '../public/brand/tour.css'
import '../public/brand/tour.js'
const { id, store, label, guide } = document.body.dataset
if (id === 'ticketing-system') document.body.style.setProperty('--ticket-photo', 'url(/studio/concert.webp)')
const nav = document.createElement('div')
nav.id = 'demoDock'
nav.innerHTML = `<a href="/event-wedding/${id}"><span>←</span> Kembali</a><strong>${label} <b>DEMO</b></strong><button id="tipsDemo">Panduan</button><button id="clearDemo">Atur ulang</button><a class="go" href="/contact?produk=${id}">Konsultasi</a>`
document.body.prepend(nav)
const modal = document.createElement('dialog')
modal.id = 'demoInfo'
document.body.append(modal)
function info(clear) {
  modal.innerHTML = `<form method="dialog"><h2>${clear ? 'Ulangi simulasi?' : label}</h2><p>${clear ? 'Perubahan dalam demo ini akan dikembalikan ke data contoh.' : guide + ' Gunakan data fiktif. Perubahan hanya berlaku di sesi browser ini.'}</p><div>${clear ? '<button value="cancel">Batal</button>' : ''}<button class="go" value="${clear ? 'reset' : 'ok'}">${clear ? 'Atur ulang' : 'Mengerti'}</button></div></form>`
  modal.returnValue = ''
  modal.showModal()
}
modal.onclose = () => {
  if (modal.returnValue === 'reset') {
    sessionStorage.removeItem(store)
    history.replaceState(null, '', location.pathname)
    location.reload()
  }
}
nav.querySelector('#tipsDemo').onclick = () => info(false)
nav.querySelector('#clearDemo').onclick = () => info(true)
