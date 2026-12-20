// This file loads independently so a failed module download still offers a way back.
(function () {
  var app = document.getElementById('app')
  function recover() {
    if (!app.querySelector('.srtWait') && app.children.length) return
    app.innerHTML = '<section class="retryGame" role="alert"><b>Game belum bisa dimuat.</b><p>Periksa koneksi atau buka di Chrome atau Safari versi terbaru.</p><button type="button">Coba lagi</button><a href="/games">Daftar game</a></section>'
    app.querySelector('button').onclick = function () { location.reload() }
  }
  var timer = setTimeout(recover, 14000)
  window.addEventListener('error', function (event) {
    if (event.target.tagName === 'SCRIPT' || event.message) recover()
  }, true)
  document.addEventListener('srt-ready', function () { clearTimeout(timer) })
  if (!window.CSS || !CSS.supports('height', '100dvh')) {
    function measure() { document.documentElement.style.setProperty('--game-h', window.innerHeight + 'px') }
    measure()
    window.addEventListener('resize', measure)
  }
})()
