import { lobbies } from './catalog.mjs'
import { modes } from './modes.mjs'
export function lobby(slug, kind, en, buttons) {
  const [name, time, description, english] = lobbies[slug]
  const mode = modes.find((row) => row[0] === kind) || modes[0]
  return (
    '<section class="menu lobby"><div class="console"><div class="captionGame no-i18n">Demo &nbsp; / &nbsp; ' +
    mode[en ? 3 : 1] +
    ' &nbsp; / &nbsp; ' +
    time +
    (en ? ' seconds' : ' detik') +
    '</div>' +
    '<h1 class="lobbyTitle no-i18n">' +
    name +
    '</h1><p class="lobbyDesc no-i18n">' +
    (en ? english : description) +
    '</p>' +
    buttons +
    '<a class="lobbyOptions no-i18n" href="#atur" data-pref="open">' +
    (en ? 'Change mode or level' : 'Ubah mode atau level') +
    '</a></div>' +
    '<img class="boardShot" src="/previews/' +
    slug +
    '-2.jpg" alt="' +
    (en ? 'Gameplay preview' : 'Contoh arena') +
    '"></section>'
  )
}
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-pref="open"]')) {
    e.preventDefault()
    document.querySelector('#setupDemo')?.click()
  }
})
