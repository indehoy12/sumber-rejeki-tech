import { useState, useEffect, lazy, Suspense, useRef } from 'react'
import { ShieldCheck, LogOut, LockKeyhole } from 'lucide-react'
import { configuration, adminSession, describe, practice } from '../cloud'
import './admin.css'
const Workspace = lazy(() => import('./Workspace'))
export default function Admin() {
  const [state, set] = useState({ phase: 'loading' })
  const [error, warn] = useState('')
  const [busy, setBusy] = useState(false)
  const api = useRef(null)
  useEffect(() => {
    document.title = 'Ruang kerja · Sumber Rejeki Tech'
    let active = true,
      generation = 0,
      release,
      unsubscribe
    const fail = (e) => {
      if (active) {
        generation++
        unsubscribe?.()
        set({ phase: 'error', info: describe(e), canLogout: Boolean(api.current) })
      }
    }
    async function init() {
      if (!(await configuration())) {
        if (active) set({ phase: 'setup' })
        return
      }
      const bridge = await adminSession()
      if (!active) return
      api.current = bridge
      release = bridge.observe(async (user) => {
        const current = ++generation
        unsubscribe?.()
        if (!active) return
        warn('')
        if (!user) {
          set({ phase: 'login' })
          return
        }
        set({ phase: 'loading' })
        try {
          await bridge.verify()
          if (!active || current !== generation) return
          unsubscribe = bridge.watch((rows, log) => {
            if (active && current === generation) set({ phase: 'ready', user, rows, log, api: bridge })
          }, fail)
        } catch (e) {
          if (active && current === generation) set({ phase: 'denied', uid: user.uid, info: describe(e) })
        }
      })
    }
    init().catch(fail)
    return () => {
      active = false
      generation++
      release?.()
      unsubscribe?.()
    }
  }, [])
  async function login(event) {
    event.preventDefault()
    if (busy || !api.current) return
    const form = event.currentTarget
    warn('')
    setBusy(true)
    try {
      if (practice) await api.current.login()
      else {
        const { email, password } = form.elements
        const attempt = api.current.login(email.value, password.value)
        password.value = ''
        await attempt
      }
    } catch (e) {
      warn(describe(e))
      form.elements.password?.focus()
    } finally {
      setBusy(false)
    }
  }
  async function logout() {
    try {
      await api.current.logout()
    } catch (e) {
      warn(describe(e))
    }
  }
  const { phase, info } = state
  if (phase === 'ready')
    return (
      <Suspense fallback={<div className="admWait">Menyiapkan ruang kerja…</div>}>
        <Workspace key={state.user.uid} {...state} logout={logout} />
      </Suspense>
    )
  return (
    <div className="adm admGate">
      <section>
        <a href="/">
          <img src="/brand/tag.webp" width="150" alt="Sumber Rejeki Tech" />
        </a>
        <div className="aOver">
          <ShieldCheck size={17} /> Administrasi privat
        </div>
        <h1>
          Ruang kerja SRT<span>.</span>
        </h1>
        {phase === 'loading' && <p role="status">Memeriksa akses…</p>}
        {phase === 'setup' && (
          <>
            <h2>Firebase belum terhubung</h2>
            <p>
              Konfigurasi web belum lengkap atau gagal dimuat. Periksa <code>public/srt-firebase.json</code>{' '}
              dan pastikan versi terbaru sudah terbit. Konsultasi tetap tersedia melalui WhatsApp.
            </p>
          </>
        )}
        {phase === 'login' && (
          <form method="post" onSubmit={login} aria-busy={busy}>
            <p>{practice ? 'Latihan lokal. Gunakan data fiktif saja.' : 'Masuk dengan akun admin SRT.'}</p>
            {!practice && (
              <div style={{ display: 'grid', gap: 16, marginBottom: 22 }}>
                <label>
                  Email admin
                  <input
                    name="email"
                    type="email"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    readOnly={busy}
                    style={{ marginTop: 6 }}
                  />
                </label>
                <label>
                  Kata sandi
                  <input
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    readOnly={busy}
                    style={{ marginTop: 6 }}
                  />
                </label>
              </div>
            )}
            <button type="submit" className="aPrimary" disabled={busy}>
              <LockKeyhole size={16} />
              {busy ? 'Memeriksa akun…' : practice ? 'Buka latihan' : 'Masuk'}
            </button>
          </form>
        )}
        {info && (
          <>
            <h2>Akses belum tersedia</h2>
            <p role="alert">{info}</p>
            {state.uid && (
              <p>
                UID akun yang sedang masuk <code>{state.uid}</code>
              </p>
            )}
            <div className="aFlex">
              <button onClick={() => location.reload()}>Coba lagi</button>
              {(phase === 'denied' || state.canLogout) && (
                <button onClick={logout}>
                  <LogOut size={15} />
                  Keluar
                </button>
              )}
            </div>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        <a href="/" className="aBack">
          Kembali ke website
        </a>
      </section>
    </div>
  )
}
