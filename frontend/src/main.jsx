import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { T } from './lib'
import * as P from './pages'
import { AuthProvider, AdminOnly, Login } from './auth'
import { Floating } from './layout'
import { SiteHeader, SiteFooter, HomePage } from './home'
import './index.css'
import './home.css'

const TITLES = {
  '/destinations': 'All Destinations', '/flights': 'Search Flights', '/guides': 'Travel Guides', '/contact': 'Contact',
  '/privacy': 'Privacy Policy', '/terms': 'Terms & Conditions', '/admin': 'Admin', '/login': 'Sign In',
}
function PageTitle() {
  const { pathname } = useLocation()
  useEffect(() => {
    const name = TITLES[pathname.replace(/\/+$/, '')]
    document.title = name ? `${name} - Voynexa` : 'Voynexa Enterprise | Travel beyond the ordinary'
  }, [pathname])
  return null
}

function Extras() {
  return ['/', '/admin'].includes(useLocation().pathname) ? null : <Floating />
}
function App() {
  const [lang] = useState('en')
  const t = T[lang]
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = ['ar', 'he'].includes(lang) ? 'rtl' : 'ltr' }, [lang])
  return (
    <BrowserRouter>
      <PageTitle />
      <SiteHeader />
      <main className="min-h-[60vh] bg-[#fafafd]">
        <Routes>
          <Route path="/" element={<HomePage />} />
          {['Destinations', 'Flights', 'Guides', 'Contact'].map(n => { const C = P[n]; return <Route key={n} path={'/' + n.toLowerCase()} element={<C t={t} />} /> })}
          <Route path="/privacy" element={<P.Legal title="Privacy policy" />} />
          <Route path="/terms" element={<P.Legal title="Terms and conditions" />} />
          <Route path="/admin" element={<AdminOnly><P.Admin /></AdminOnly>} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
      <SiteFooter />
      <Extras />
    </BrowserRouter>
  )
}
createRoot(document.getElementById('root')).render(<StrictMode><AuthProvider><App /></AuthProvider></StrictMode>)