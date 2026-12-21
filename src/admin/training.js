// Local integration exercises only. Vite removes this module from production.
import { conflict } from '../cloud'
const key = 'srt-training-1'
const read = () => JSON.parse(localStorage.getItem(key) || '{"rows":[],"log":[]}')
const write = (d) => {
  localStorage.setItem(key, JSON.stringify(d))
  window.dispatchEvent(new Event('srt-training'))
}
export function receive(row) {
  const d = read()
  if (!d.rows.find((r) => r.id === row.id)) d.rows.push({ ...row, stamp: Date.now() })
  write(d)
}
export function sandbox() {
  let callback
  return {
    observe(fn) {
      callback = fn
      fn(null)
      return () => {
        callback = null
      }
    },
    async login() {
      callback({ email: 'Latihan di perangkat ini', uid: 'lokal' })
    },
    async logout() {
      callback(null)
    },
    async verify() {},
    watch(fn) {
      function sync() {
        const { rows, log } = read()
        fn(rows, log)
      }
      sync()
      window.addEventListener('storage', sync)
      window.addEventListener('srt-training', sync)
      return () => {
        window.removeEventListener('storage', sync)
        window.removeEventListener('srt-training', sync)
      }
    },
    async save(rows, label) {
      const d = read()
      for (const r of rows) {
        if ((d.rows.find((x) => x.id === r.id)?.v || 0) !== (r.v || 0)) throw new Error(conflict)
        d.rows = d.rows.filter((x) => x.id !== r.id)
        if (!r._del)
          d.rows.push({
            ...r,
            created: r.created || r.stamp || Date.now(),
            v: (r.v || 0) + 1,
            stamp: Date.now(),
          })
      }
      d.log = [{ id: crypto.randomUUID(), label, stamp: Date.now(), by: 'lokal' }, ...d.log].slice(0, 60)
      write(d)
    },
  }
}
