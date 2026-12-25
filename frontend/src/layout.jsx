import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { FaPlaneDeparture, FaSearch, FaGlobe, FaPhoneAlt, FaEnvelope, FaFacebook, FaInstagram, FaTwitter, FaCalendarAlt, FaWhatsapp, FaTimes, FaBars, FaCompass, FaArrowRight, FaCheck, FaChevronDown } from 'react-icons/fa'
import { T, LANGS, MONTHS, TAGS } from './lib'
import { useAuth } from './auth'

const env = import.meta.env
// Contact details and social links: change them here or in frontend/.env
const PHONE = env.VITE_PHONE || '+917600701956'
const MAIL = env.VITE_EMAIL || 'info@voynexa.com'
const SOCIALS = [
  [FaFacebook, 'Facebook', env.VITE_FACEBOOK || 'https://www.facebook.com/', 'hover:bg-[#1877f2]'],
  [FaInstagram, 'Instagram', env.VITE_INSTAGRAM || 'https://www.instagram.com/', 'hover:bg-[#e1306c]'],
  [FaTwitter, 'Twitter', env.VITE_TWITTER || 'https://x.com/', 'hover:bg-[#1da1f2]'],
]

function LanguageMenu({ lang, setLang }) {
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  useEffect(() => {
    const close = e => (e.key === 'Escape' || (e.type === 'pointerdown' && !box.current.contains(e.target))) && setOpen(false)
    addEventListener('pointerdown', close)
    addEventListener('keydown', close)
    return () => { removeEventListener('pointerdown', close); removeEventListener('keydown', close) }
  }, [])
  return (
    <div ref={box} className="relative">
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Language" className="flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold">
        <FaGlobe />{lang.toUpperCase()}<FaChevronDown className={`text-xs transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul className="absolute start-0 top-full z-30 mt-2 max-h-[min(28rem,65vh)] w-72 overflow-y-auto rounded-2xl bg-white p-2 text-slate-700 shadow-2xl [scrollbar-color:#d9d6f3_transparent] [scrollbar-width:thin] xl:start-auto xl:end-0">
          {LANGS.map(l => (
            <li key={l.code}>
              <button lang={l.code} aria-current={l.code === lang} onClick={() => { setLang(l.code); setOpen(false) }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start ${l.code === lang ? 'brand-bg text-white' : 'hover:bg-[#f7f1e1]'}`}>
                <span className="w-6 text-sm">{l.flag}</span>{l.name}
                {l.code === lang ? <FaCheck className="text-sm" /> : <span className="ms-auto text-sm text-slate-400">{l.native}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function Header({ lang, setLang }) {
  const t = T[lang], go = useNavigate()
  const { user, logout } = useAuth()
  const [s, setS] = useState('')
  const [menu, setMenu] = useState(false)
  const search = e => { e.preventDefault(); go('/destinations?search=' + encodeURIComponent(s)) }
  return (
    <header className="brand-bg relative z-20 text-white">
      <nav className="shell flex flex-wrap items-center gap-x-5 gap-y-3 py-5 xl:flex-nowrap">
        <Link to="/" className="flex items-center gap-2 me-auto text-2xl sm:text-[1.8rem] xl:me-0 font-bold tracking-wide"><FaPlaneDeparture />VOYNEXA</Link>
        <button onClick={() => setMenu(!menu)} aria-label="Menu" aria-expanded={menu} className="p-2 text-2xl xl:hidden">{menu ? <FaTimes /> : <FaBars />}</button>
        <form onSubmit={search} className="order-last flex h-11 w-full min-w-0 md:w-72 xl:order-none xl:shrink overflow-hidden rounded-full border-2 border-white/30 bg-white/10">
          <input value={s} onChange={e => setS(e.target.value)} aria-label="Search destinations" placeholder="Search destinations (e.g. Bali)" className="min-w-0 flex-1 bg-transparent px-5 placeholder-white/70 outline-none" />
          <button aria-label="Search" className="border-s-2 border-white/30 px-5"><FaSearch /></button>
        </form>
        <div onClick={e => e.target.closest('a') && setMenu(false)} className={`${menu ? 'flex' : 'hidden'} order-last w-full flex-col items-start gap-4 font-medium xl:order-none xl:ms-auto xl:flex xl:w-auto xl:shrink-0 xl:flex-row xl:items-center xl:gap-5 xl:whitespace-nowrap`}>
          {['Home', 'Destinations', 'Flights', 'Guides', 'Contact'].map(n => <NavLink key={n} end to={n === 'Home' ? '/' : '/' + n.toLowerCase()}>{t[n]}</NavLink>)}
          {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
          {/* Sign in tab hidden for now. To show it again, replace the next line with: user ? <button onClick={logout}>Sign Out</button> : <NavLink to="/login">Sign In</NavLink> */}
          {user && <button onClick={logout}>Sign Out</button>}
          <LanguageMenu lang={lang} setLang={setLang} />
        </div>
      </nav>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="brand-bg text-white">
      <div className="shell grid gap-10 py-12 md:grid-cols-3">
        <div>
          <h3 className="mb-5 flex items-center gap-2 text-xl font-bold"><FaPlaneDeparture />VOYNEXA</h3>
          <p className="max-w-sm">Your trusted travel partner for unforgettable journeys to exotic destinations around the world.</p>
        </div>
        <div>
          <h3 className="mb-5 text-xl font-bold">Quick Links</h3>
          <ul className="space-y-1 text-white/80">
            <li><Link to="/">Home</Link></li><li><Link to="/destinations">Destinations</Link></li><li><Link to="/contact">Contact Us</Link></li>
          </ul>
        </div>
        <div className="space-y-4">
          <h3 className="text-xl font-bold">Contact Us</h3>
          <a href={`tel:${PHONE}`} className="flex items-center gap-2 transition hover:translate-x-1 hover:underline"><FaPhoneAlt />{PHONE}</a>
          <a href={`mailto:${MAIL}`} className="flex items-center gap-2 transition hover:translate-x-1 hover:underline"><FaEnvelope />{MAIL}</a>
          <a href="https://www.voynexa.com" className="flex items-center gap-2 transition hover:translate-x-1 hover:underline"><FaGlobe />www.voynexa.com</a>
          <div className="flex gap-3 text-3xl text-white/80">
            {SOCIALS.map(([Icon, label, url, color]) =>
              <a key={label} href={url} aria-label={label} title={label} target="_blank" rel="noopener noreferrer"
                className={`rounded-full p-2 transition duration-300 hover:-translate-y-1.5 hover:scale-110 hover:text-white hover:shadow-xl ${color}`}><Icon /></a>)}
          </div>
        </div>
      </div>
      <div className="border-t border-white/20 py-6 px-4 pb-24 text-center xl:pb-6">
        © 2026 Voynexa Enterprise. All Rights Reserved. <span className="mx-3">|</span>
        <Link to="/privacy" className="text-white/80">Privacy Policy</Link><span className="mx-3">|</span>
        <Link to="/terms" className="text-white/80">Terms &amp; Conditions</Link>
      </div>
    </footer>
  )
}

export function Floating() {
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState(0)
  const [tag, setTag] = useState('')
  const go = useNavigate()
  useEffect(() => {
    const esc = e => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [])
  const chip = on => `border-2 font-medium ${on ? 'brand-bg border-transparent text-white' : 'border-[#eadfbe] bg-white text-slate-600 hover:border-[#9a7416]'}`
  return (<>
    {open && (
      <div onClick={e => e.target === e.currentTarget && setOpen(false)} className="fixed inset-0 z-30 flex overflow-y-auto bg-black/50 p-4">
        <div role="dialog" aria-modal="true" aria-label="Find your perfect season" className="m-auto w-full max-w-[500px] overflow-hidden rounded-2xl bg-white text-slate-700 shadow-2xl">
          <div className="brand-bg flex items-center justify-between px-4 py-4 text-white">
            <h3 className="flex items-center gap-2 text-xl font-medium"><FaCompass />Find Your Perfect Season</h3>
            <button onClick={() => setOpen(false)} aria-label="Close" className="text-2xl text-white/70 hover:text-white"><FaTimes /></button>
          </div>
          <div className="p-4">
            <p className="mb-3 mt-1 font-semibold">When are you planning to travel?</p>
            <div className="grid grid-cols-4 gap-2">{MONTHS.map((m, i) =>
              <button key={m} aria-pressed={month === i + 1} onClick={() => setMonth(i + 1)} className={`rounded-xl py-2.5 text-sm ${chip(month === i + 1)}`}>{m}</button>)}</div>
            <p className="mb-3 mt-6 font-semibold">What matters most to you? <span className="text-sm font-normal">(optional)</span></p>
            <div className="flex flex-wrap gap-2.5">{['☀️ Best Weather', '💰 Budget Deals', '🏄 Water Activities', '🎭 Festivals'].map((l, i) =>
              <button key={l} aria-pressed={tag === TAGS[i]} onClick={() => setTag(tag === TAGS[i] ? '' : TAGS[i])} className={`rounded-full px-5 py-2 text-sm ${chip(tag === TAGS[i])}`}>{l}</button>)}</div>
            <button disabled={!month} className="brand-bg mt-6 flex w-full items-center justify-center gap-2 rounded-full py-3 font-semibold text-white disabled:opacity-50"
              onClick={() => { setOpen(false); go(`/destinations?month=${month}&tag=${tag}`) }}>Show My Destinations <FaArrowRight /></button>
          </div>
        </div>
      </div>
    )}
    <div className="fixed bottom-4 left-3 z-20 flex items-center gap-2 sm:left-6 sm:gap-3">
      <button onClick={() => setOpen(!open)} aria-label="Plan by season" className="brand-bg grid size-12 sm:size-[62px] place-items-center rounded-full text-2xl text-white shadow-[0_0_0_6px_rgba(11,20,40,.2)]"><FaCalendarAlt /></button>
      <button onClick={() => setOpen(!open)} className="rounded-full bg-white px-3 py-2 text-xs sm:px-5 sm:py-2.5 sm:text-sm font-semibold text-[#14213d] shadow-lg">🌍 Plan by Season</button>
    </div>
    <a href={`https://wa.me/${env.VITE_WHATSAPP}?text=${encodeURIComponent("Hi Voynexa, I'm interested in planning a trip")}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"
      className="fixed bottom-4 right-3 z-20 grid size-12 sm:right-4 sm:size-[60px] place-items-center rounded-full bg-[#25d366] text-3xl text-white shadow-xl"><FaWhatsapp /></a>
  </>)
}