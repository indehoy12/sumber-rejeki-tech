import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import Seo from '../components/Seo'
import { useLanguage } from '../hooks/useLanguage'
export default function About() {
  const { t, lang } = useLanguage(),
    a = t.aboutPage,
    en = lang === 'en'
  return (
    <>
      <Seo title={a.seoTitle} description={a.desc} />
      <section className="pageband">
        <div className="wrap">
          <h1>
            {en ? 'About us' : 'Tentang kami'}
            <span>.</span>
          </h1>
          <p>{a.lead}</p>
        </div>
      </section>
      <section className="wrap">
        <h2>{a.whoTitle}</h2>
        <div className="cards aboutgrid">
          {a.who.map((w) => (
            <div key={w.title}>
              <h3>{w.title}</h3>
              <p>{w.desc}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="wash">
        <div className="wrap pair blockpad">
          <div>
            <h2>{a.approachTitle}</h2>
            <Link className="btn" to="/contact">
              {a.ctaBtn}
              <ArrowUpRight />
            </Link>
          </div>
          <div>
            {a.approach.map((p, i) => (
              <div className="step" key={p.title}>
                <span>0{i + 1}</span>
                <div>
                  <h3>{p.title}</h3>
                  <p>{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
