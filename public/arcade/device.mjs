// Preferences are optional. Some in-app browsers block reads as well as writes.
const memory = new Map()
export const prefs = {
  getItem(key) {
    if (memory.has(key)) return memory.get(key)
    try { return window.localStorage.getItem(key) } catch { return null }
  },
  setItem(key, value) {
    memory.set(key, String(value))
    try { window.localStorage.setItem(key, value) } catch { /* session only */ }
  },
}

// IDs are local to a single game. randomUUID is unavailable on http://LAN-IP.
export function roundId() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 15) | 64
  bytes[8] = (bytes[8] & 63) | 128
  return Array.from(bytes, (v, i) =>
    ([4,6,8,10].includes(i) ? '-' : '') + v.toString(16).padStart(2,'0')
  ).join('')
}

export function snapshot(data) {
  return typeof structuredClone === 'function' ? structuredClone(data) : JSON.parse(JSON.stringify(data))
}
