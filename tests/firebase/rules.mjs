// Run only under the Firestore Emulator, never against a real project.
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing'
import {
  doc,
  collection,
  setDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore'
import { readFileSync } from 'node:fs'
const endpoint = process.env.FIRESTORE_EMULATOR_HOST
if (!endpoint || !/^127[.]0[.]0[.]1:[0-9]+$/.test(endpoint))
  throw Error('Jalankan dari firebase emulators:exec lokal.')
const rules = readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8').replace(
  /request.auth.uid == '[^']*'/,
  "request.auth.uid == 'owner-fixture'",
)
const env = await initializeTestEnvironment({
  projectId: 'demo-srt-admin',
  firestore: { rules, host: '127.0.0.1', port: Number(endpoint.split(':')[1]) },
})
try {
  await env.clearFirestore()
  const user = (uid, provider = 'password', verified = false) =>
    env
      .authenticatedContext(uid, { email_verified: verified, firebase: { sign_in_provider: provider } })
      .firestore()
  const owner = user('owner-fixture'),
    other = user('other-fixture'),
    guest = env.unauthenticatedContext().firestore()
  const inquiry = (db) => doc(db, 'inbox/abcde012345678912345')
  const record = (db) => doc(db, 'records/profile')
  const data = {
    kind: 'lead',
    v: 1,
    name: 'Tes',
    org: '',
    reach: 'contoh@example.org',
    need: 'Coba layanan game.',
    mode: '',
    service: 'paket-booth',
    source: 'Website',
    status: 'Baru',
    stamp: serverTimestamp(),
  }
  await assertSucceeds(setDoc(inquiry(guest), data))
  for (const invalid of [
    { status: 'Selesai' },
    { role: 'owner' },
    { name: '' },
    { need: 'x' },
    { reach: '000' },
    { stamp: 1 },
  ]) {
    await assertFails(setDoc(doc(collection(guest, 'inbox')), { ...data, ...invalid }))
  }
  for (const db of [
    guest,
    other,
    user('other-fixture', 'password', true),
    user('owner-fixture', 'google.com', true),
    user('owner-fixture', 'anonymous'),
  ]) {
    await assertFails(getDoc(inquiry(db)))
    await assertFails(getDocs(collection(db, 'inbox')))
    await assertFails(updateDoc(inquiry(db), { name: 'Ubah' }))
    await assertFails(deleteDoc(inquiry(db)))
    await assertFails(getDoc(record(db)))
    await assertFails(setDoc(record(db), { kind: 'profile' }))
    await assertFails(getDocs(collection(db, 'journal')))
  }
  await assertSucceeds(getDocs(collection(owner, 'inbox')))
  await assertSucceeds(setDoc(record(owner), { kind: 'profile' }))
  await assertSucceeds(getDoc(record(user('owner-fixture', 'password', true))))
  const entry = doc(collection(owner, 'journal'))
  await assertSucceeds(setDoc(entry, { label: 'Uji', by: 'owner-fixture', stamp: serverTimestamp() }))
  await assertSucceeds(getDoc(entry))
  await assertFails(updateDoc(entry, { label: 'Ubah' }))
  await assertFails(deleteDoc(entry))
  await assertSucceeds(updateDoc(inquiry(owner), { status: 'Dihubungi' }))
  await assertSucceeds(deleteDoc(inquiry(owner)))
  await assertFails(getDoc(doc(owner, 'other/unknown')))
  console.log('Uji akses Firestore lulus.')
} finally {
  await env.cleanup()
}
