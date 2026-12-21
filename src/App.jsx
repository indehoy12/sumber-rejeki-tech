import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom'
import { Shell, Home, Catalog, Product, Gallery, FAQ } from './Portal'
import { groupInfo, lookup, detail } from './data/library'
import Packages from './Packages'
import About from './pages/About'
import Privacy from './pages/Privacy'
import Terms from './pages/Terms'
import NotFound from './pages/NotFound'
const Admin = lazy(() => import('./admin/Admin'))
const Try = lazy(() => import('./Try'))
const Contact = lazy(() => import('./Consult'))
function Old() {
  const { slug } = useParams(),
    p = lookup(slug)
  return <Navigate replace to={p ? detail(p) : slug === 'event-game' ? '/games' : '/event-wedding'} />
}
export default function App() {
  return (
    <BrowserRouter>
      <Suspense
        fallback={
          <div className="boot" role="status" aria-label="Memuat halaman">
            <div className="bootNav" />
            <div className="bootPage">
              <i />
              <i />
              <i />
            </div>
          </div>
        }
      >
        <Routes>
          <Route path="/admin/*" element={<Admin />} />
          <Route path="/coba/:type/:slug" element={<Try />} />
          <Route path="/coba/sistem/e-certificate" element={<Navigate to="/event-wedding" replace />} />
          <Route path="/event-wedding/e-certificate" element={<Navigate to="/event-wedding" replace />} />
          <Route element={<Shell />}>
            <Route path="paket" element={<Packages />} />
            <Route index element={<Home />} />
            {Object.keys(groupInfo).map((g) => (
              <Route key={g} path={g}>
                <Route index element={<Catalog group={g} />} />
                <Route path=":slug" element={<Product group={g} />} />
              </Route>
            ))}
            <Route path="portfolio" element={<Gallery />} />
            <Route path="faq" element={<FAQ />} />
            <Route path="contact" element={<Contact />} />
            <Route path="about" element={<About />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="terms" element={<Terms />} />
            <Route path="products/:slug" element={<Old />} />
            {Object.entries({
              products: '/event-wedding',
              solutions: '/#layanan',
              'website-development': '/website',
              'custom-software-development': '/website/custom-app',
              demo: '/portfolio',
            }).map(([k, v]) => (
              <Route path={k} key={k} element={<Navigate replace to={v} />} />
            ))}
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
