import { Link } from 'react-router-dom'
import { useLanguage } from './hooks/useLanguage'
import { available as bundles } from './data/bundles'
import { detail, lookup } from './data/library'
import Seo from './components/Seo'

const photos = ['coffee', 'camera', 'living', 'study', 'concert', 'arcade']
export default function Packages() {
  const en = useLanguage().lang === 'en'
  return (
    <div className="wrap srtPackages">
      <Seo
        title={en ? 'Service bundles' : 'Paket layanan'}
        description={
          en
            ? 'Compare six bundles for your project.'
            : 'Pilih layanan untuk usaha, pernikahan atau acara Anda.'
        }
      />
      <header>
        <span className="over">Sumber Rejeki Tech</span>
        <h1>
          {en ? 'Service bundles' : 'Paket layanan'}
          <span>.</span>
        </h1>
        <p>
          {en
            ? 'Explore the services in each bundle. Choose a package to discuss your project, or ask about a single service.'
            : 'Buka nama layanan untuk melihat detail dan demonya. Pilih paket yang paling dekat dengan rencana Anda, atau pesan satu layanan saja.'}
        </p>
      </header>
      {!bundles.length && <p>Hubungi kami untuk menyusun paket.</p>}
      <div className="bundleGrid">
        {bundles.map((b, i) => (
          <article key={b.slug} id={b.slug}>
            <img
              loading={i < 2 ? 'eager' : 'lazy'}
              src={'/studio/' + photos[i] + '.webp'}
              alt=""
              width="720"
              height="320"
            />
            <span className="over">{en ? b.audienceEn : b.audience}</span>
            <h2>{en ? b.en : b.name}</h2>
            <p>{en ? b.descEn : b.desc}</p>
            <ul>
              {b.items.map((s) => {
                const a = lookup(s)
                return (
                  <li key={s}>
                    <Link to={detail(a)}>{en && a.english ? a.english : a.name}</Link>
                  </li>
                )
              })}
            </ul>
            <p className="prep">
              <strong>{en ? 'What to prepare' : 'Yang perlu disiapkan'}</strong>{' '}
              {en ? b.prepareEn : b.prepare}
            </p>
            <Link
              className="btn"
              to={'/contact?paket=' + b.slug}
              aria-label={(en ? 'Ask about ' : 'Konsultasi paket ') + (en ? b.en : b.name)}
            >
              {en ? 'Discuss this bundle' : 'Konsultasi paket'}
            </Link>
          </article>
        ))}
      </div>
      <p className="srtHint">
        {en
          ? 'These combinations are suggestions. We confirm individual features, integrations, equipment, hosting and onsite staff in a written proposal.'
          : 'Susunan paket bisa disesuaikan. Integrasi antarsistem, perangkat, hosting dan operator di lokasi dikonfirmasi dalam penawaran tertulis.'}{' '}
        <Link to="/contact">{en ? 'Talk to us' : 'Hubungi kami'}</Link>
      </p>
    </div>
  )
}
