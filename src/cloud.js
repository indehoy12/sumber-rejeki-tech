// Only loaded from /contact and /admin. No service account, no privileged key.
export const practice =
  import.meta.env.DEV &&
  import.meta.env.MODE === 'latihan' &&
  ['127.0.0.1', 'localhost'].includes(location.hostname)
let client, config
export function configuration() {
  if (practice) return Promise.resolve({ practice: true })
  config ??= fetch('/srt-firebase.json', { cache: 'no-store' })
    .then(async (res) => {
      if (!res.ok) return null
      const data = await res.json()
      const keys = ['apiKey', 'projectId', 'appId', 'authDomain']
      if (!keys.every((k) => typeof data[k] === 'string' && data[k].trim().length > 3)) return null
      for (const k of keys) data[k] = data[k].trim()
      // Missing or blank explicitly means no App Check. Never skip a configured provider on failure.
      if (data.appCheckSiteKey != null && typeof data.appCheckSiteKey !== 'string') return null
      data.appCheckSiteKey = (data.appCheckSiteKey ?? '').trim()
      if (data.appCheckSiteKey === data.apiKey) return null
      return data
    })
    .catch(() => null)
  return config
}
export const uid = () => crypto.randomUUID()
export const pathFor = (r) => (r.kind === 'lead' ? 'inbox' : 'records')
export const conflict = 'Data sudah berubah di perangkat lain. Tutup editor lalu buka kembali.'
export function describe(e) {
  if (e.code === 'permission-denied')
    return 'Akses ditolak. Periksa UID, aturan Firestore yang diterbitkan dan status penerapan App Check.'
  if (e.code === 'resource-exhausted') return 'Kuota sementara habis. Cek Usage di Firebase.'
  if (e.code === 'unavailable') return 'Server belum terjangkau. Periksa koneksi internet.'
  if (e.code === 'auth/too-many-requests') return 'Terlalu banyak percobaan. Tunggu sebelum masuk lagi.'
  if (e.code === 'auth/network-request-failed') return 'Periksa koneksi internet lalu coba masuk lagi.'
  if (e.code === 'auth/operation-not-allowed')
    return 'Periksa pengaturan Email/Password di Firebase Authentication.'
  if (['auth/invalid-api-key', 'auth/api-key-not-valid', 'auth/configuration-not-found'].includes(e.code))
    return 'Periksa konfigurasi aplikasi web di Firebase dan file srt-firebase.json.'
  if (e.code?.startsWith('auth/')) return 'Gagal masuk. Periksa email dan kata sandi, lalu coba lagi.'
  if (e.code?.startsWith('appCheck/')) return 'Verifikasi App Check gagal. Periksa domain dan kunci publik.'
  return e.message || 'Sambungan gagal. Coba lagi.'
}
async function load() {
  const cfg = await configuration()
  if (!cfg) throw new Error('Konfigurasi belum lengkap.')
  const { appCheckSiteKey, ...web } = cfg
  const base = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-'
  const moduleFor = (name) => import(/* @vite-ignore */ base + name + '.js')
  const [main, f] = await Promise.all(['app', 'firestore'].map(moduleFor))
  const app = main.initializeApp(web)
  let proof
  if (appCheckSiteKey) {
    const check = await moduleFor('app-check')
    const attest = check.initializeAppCheck(app, {
      provider: new check.ReCaptchaEnterpriseProvider(appCheckSiteKey),
      isTokenAutoRefreshEnabled: true,
    })
    proof = () => check.getToken(attest, false)
  }
  const db = f.getFirestore(app)
  return { app, moduleFor, db, f, proof }
}
const firebase = () =>
  (client ??= load().catch((e) => {
    client = null
    throw e
  }))
export async function sendLead(data, id) {
  const row = { kind: 'lead', v: 1, status: 'Baru', source: 'Website', ...data }
  if (practice) return (await import('./admin/training')).receive({ ...row, id })
  const { db, f, proof } = await firebase()
  await proof?.()
  await f.setDoc(f.doc(db, 'inbox', id), { ...row, stamp: f.serverTimestamp() })
}
export async function adminSession() {
  if (practice) return (await import('./admin/training')).sandbox()
  const { db, f, proof, moduleFor, app } = await firebase()
  const sdk = await moduleFor('auth')
  const auth = sdk.getAuth(app)
  await sdk.setPersistence(auth, sdk.browserSessionPersistence)
  return {
    async login(email, password) {
      await proof?.()
      await sdk.signInWithEmailAndPassword(auth, email.trim(), password)
    },
    logout: () => sdk.signOut(auth),
    observe: (callback) => sdk.onAuthStateChanged(auth, callback),
    async verify() {
      await proof?.()
      // Firestore, not the route or a local flag, decides if this user can read.
      await f.getDocFromServer(f.doc(db, 'records', 'profile'))
    },
    watch(receive, fail) {
      const sets = {}
      const listeners = ['records', 'inbox', 'journal'].map((key) => {
        const col = f.collection(db, key)
        const query = key === 'journal' ? f.query(col, f.orderBy('stamp', 'desc'), f.limit(60)) : col
        return f.onSnapshot(
          query,
          { includeMetadataChanges: true },
          (snap) => {
            if (snap.metadata.hasPendingWrites) return
            sets[key] = snap.docs.map((d) => {
              const { stamp, ...other } = d.data()
              return { ...other, id: d.id, stamp: stamp?.toMillis() || 0 }
            })
            if (sets.inbox && sets.records && sets.journal)
              receive([...sets.records, ...sets.inbox], sets.journal)
          },
          fail,
        )
      })
      return () => listeners.forEach((fn) => fn())
    },
    async save(rows, label) {
      if (!auth.currentUser || !navigator.onLine) throw new Error('Periksa login dan koneksi internet.')
      const refs = rows.map((r) => f.doc(db, pathFor(r), r.id))
      const log = f.doc(f.collection(db, 'journal'))
      await f.runTransaction(db, async (tx) => {
        const live = await Promise.all(refs.map((ref) => tx.get(ref)))
        rows.forEach((r, i) => {
          const prev = live[i].data()
          if ((prev?.v || 0) !== (r.v || 0)) throw new Error(conflict)
          if (r._del) tx.delete(refs[i])
          else {
            const copy = {
              ...r,
              created: r.created || r.stamp || Date.now(),
              v: (r.v || 0) + 1,
              stamp: f.serverTimestamp(),
            }
            delete copy.id
            tx.set(refs[i], copy)
          }
        })
        tx.set(log, { label, stamp: f.serverTimestamp(), by: auth.currentUser.uid })
      })
    },
  }
}
