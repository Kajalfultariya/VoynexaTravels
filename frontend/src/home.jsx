import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api } from './lib'
import { useAuth } from './auth'

const PHONE = import.meta.env.VITE_PHONE || '+917600701956'
const MAIL = (import.meta.env.VITE_EMAIL || 'info@voynexa.com').trim()
const NAV = [['Home', 'home'], ['Services', 'services'], ['Destinations', 'destinations'], ['About us', 'about'], ['Contact', 'enquiry']]
const SERVICES = [
  ['Flights', '✈', 'Flight tickets', 'Domestic and international flights, planned for your timing and budget.'],
  ['Hotels', '▣', 'Hotel bookings', 'Find comfortable stays, premium resorts and city hotels.'],
  ['Holidays', '☀', 'Tour packages', 'Customized domestic and international holiday experiences.'],
  ['Visa', '▤', 'Visa assistance', 'Application guidance and document preparation support.'],
  ['Passport', '▥', 'Passport services', 'New passport, renewal, Tatkaal, corrections and appointment assistance.'],
  ['Rail & Bus', '▦', 'Railway & bus', 'Assistance with domestic rail and bus travel planning.'],
  ['Forex', '₹', 'Currency exchange', 'Currency exchange assistance through appropriate authorized providers.'],
]
// [label, placeholder, type]
const FORMS = {
  Flights: ['Find the right flight for your journey', [['From', 'Departure city'], ['To', 'Destination city'], ['Departure date', '', 'date'], ['Travellers', '1 adult']]],
  Hotels: ['Find your next stay', [['Destination', 'City or resort'], ['Check-in', '', 'date'], ['Check-out', '', 'date'], ['Guests', '2 adults']]],
  Holidays: ['Create your ideal holiday', [['Destination', 'Where would you like to go?'], ['Travel date', '', 'date'], ['Duration', 'e.g. 5 nights'], ['Travellers', '2 adults']]],
  Visa: ['Get assistance with your visa', [['Country', 'Destination country'], ['Visa type', 'Tourist / business'], ['Travel date', '', 'date'], ['Applicants', '1 applicant']]],
  Passport: ['Get passport documentation assistance', [['Service', 'New / renewal / Tatkaal'], ['City', 'Your city'], ['Preferred date', '', 'date'], ['Applicants', '1 applicant']]],
  'Rail & Bus': ['Plan your railway or bus journey', [['From', 'Departure city'], ['To', 'Arrival city'], ['Travel date', '', 'date'], ['Travellers', '1 adult']]],
  Forex: ['Request currency exchange assistance', [['Currency', 'USD / EUR / THB'], ['Amount', 'Approximate amount'], ['Required date', '', 'date'], ['City', 'Your city']]],
}
const PLACES = [['Thailand', 'Phuket · Krabi · Bangkok'], ['Vietnam', 'Hanoi · Da Nang · Ha Long Bay'], ['Bali', 'Ubud · Seminyak · Nusa Dua'], ['Dubai', 'City breaks · desert experiences'], ['Singapore', 'Marina Bay · Sentosa · Gardens by the Bay'], ['Malaysia', 'Kuala Lumpur · Genting Highlands · Langkawi'], ['Kerala', 'Backwaters · Munnar · beaches', 'India'], ['Rajasthan', 'Heritage · deserts · wildlife', 'India'], ['Shimla–Manali', 'Himalayan scenery · hill stations · mountain escapes', 'India']]
const scrollToId = id => id === 'home' ? window.scrollTo(0, 0) : document.getElementById(id)?.scrollIntoView()
const toForm = () => scrollToId('enquiry')

// Scrolls to a home page section without adding # to the address
function Go({ to, onClick, ...props }) {
  const go = useNavigate(), { pathname } = useLocation()
  return <a {...props} href="/" onClick={e => {
    e.preventDefault(); onClick?.()
    pathname === '/' ? scrollToId(to) : go('/', { state: { to } })
  }} />
}

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const admin = useLocation().pathname === '/admin'
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  return (<div className="vx vx-top">
    <div className="topbar"><div className="wrap"><span>Domestic &amp; International Travel Services</span><span>Voynexa Enterprise · Ahmedabad, India</span></div></div>
    <header className="header"><div className="wrap nav">
      <Go to="home" className="brand" aria-label="Voynexa Enterprise home"><img className="logo" src="/assets/voynexa-logo.jpg" alt="Voynexa Enterprise" /><span className="tagline">Connecting Dreams to Reality</span></Go>
      {!admin && <nav className={`links${open ? ' open' : ''}`}>{NAV.map(([n, id]) => <Go key={id} to={id} onClick={() => setOpen(false)}>{n}</Go>)}</nav>}
      {!admin && <Go className="cta" to="enquiry">Plan my journey</Go>}
      {!admin && <button className="mobile" aria-label="Toggle navigation" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? '×' : '☰'}</button>}
      {admin && user?.role === 'admin' && <button type="button" className="cta" onClick={() => { logout(); navigate('/') }}>Sign Out</button>}
    </div></header>
  </div>)
}

export function SiteFooter() {
  const admin = useLocation().pathname === '/admin'
  return (<footer className="vx vx-foot"><div className="wrap">
    <div className="footer-top">
      <div><strong>VOYNEXA <span className="gold">ENTERPRISE</span></strong><p>Domestic &amp; international travel services · Ahmedabad, India</p>
        <p><a href={`tel:${PHONE}`}>{PHONE}</a> · <a href={`mailto:${MAIL}`}>{MAIL}</a> · <a href="https://www.voynexa.com">www.voynexa.com</a></p></div>
      {!admin && <div className="footer-links"><Go to="services">Services</Go><Go to="destinations">Destinations</Go><Go to="enquiry">Enquiry</Go><Link to="/guides">Travel guides</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link></div>}
    </div>
    <div className="footer-bottom"><span>© 2026 Voynexa Enterprise.</span><span>Rates subject to availability.</span></div>
  </div></footer>)
}

export function HomePage() {
  const [active, setActive] = useState('Flights')
  const [form, setForm] = useState({ name: '', email: '', phone: '', service: 'Flights', destination: '', details: '' })
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [round, setRound] = useState(0) // changing it empties the quick form
  const { state, key } = useLocation()
  useEffect(() => { if (state?.to) scrollToId(state.to) }, [key])
  const pick = name => { setActive(name); setForm(f => ({ ...f, service: name })) }
  const set = e => setForm({ ...form, [e.target.name]: e.target.value })
  function quick(e) {
    e.preventDefault()
    const values = [...new FormData(e.target)].filter(([, v]) => v)
    setForm(f => ({ ...f, service: active,
      destination: values.filter(([k]) => ['From', 'To', 'Destination', 'Country', 'City'].includes(k)).map(([, v]) => v).join(' – '),
      details: values.map(([k, v]) => k + ': ' + v).join('\n') }))
    toForm()
  }
  async function send(e) {
    e.preventDefault()
    const { name, email, phone, ...details } = form
    const trap = e.target.elements.website.value
    if (trap) details.website = trap
    setBusy(true); setMsg('')
    try {
      await api('/enquiries', { kind: 'trip', name, email, phone, details })
      setForm({ name: '', email: '', phone: '', service: 'Flights', destination: '', details: '' }); setActive('Flights'); setRound(r => r + 1); setMsg('Sent. We will contact you soon.')
    } catch (err) { setMsg(err.message) }
    setBusy(false)
  }
  const input = (name, label, props) => <div className="field"><label htmlFor={name}>{label}</label><input id={name} name={name} value={form[name]} onChange={set} {...props} /></div>
  const head = (small, title, text) => <div className="section-head"><div><div className="small-title">{small}</div><h2>{title}</h2></div><p>{text}</p></div>
  return (<div className="vx" id="home">
    <section className="hero"><div className="wrap">
      <div className="eyebrow">Discover a world of possibilities</div>
      <h1>Every journey.<br /><em>Extraordinary.</em></h1>
      <p>From your first flight to your next unforgettable escape, we help you plan travel that feels truly yours.</p>
      <Go to="destinations" className="cta">Explore destinations</Go>
    </div></section>
    <section className="booking wrap" aria-label="Travel service enquiry"><div className="booking-panel">
      <div className="tabs">{SERVICES.map(([n, icon]) => <button key={n} type="button" aria-pressed={active === n} className={`tab${active === n ? ' active' : ''}`} onClick={() => pick(n)}><span className="symbol" aria-hidden="true">{icon}</span>{n}</button>)}</div>
      <form className="quick" key={active + round} onSubmit={quick}>
        <p className="form-title">{FORMS[active][0]}</p>
        <div className="fields">
          {FORMS[active][1].map(([label, placeholder, type = 'text'], i) => <div className="field" key={label}><label htmlFor={'q' + i}>{label}</label><input id={'q' + i} name={label} type={type} placeholder={placeholder} required={i === 0} /></div>)}
          <button className="cta">Get options</button>
        </div>
        <p className="note">Request personalized options. All rates and availability are confirmed at the time of booking.</p>
      </form>
    </div></section>
    <section className="section" id="services"><div className="wrap">
      {head('Everything for your journey', 'Travel made seamless.', 'One place to plan your trip, book your essentials and get the support you need before you travel.')}
      <div className="services">{SERVICES.map(([n, icon, title, text]) => <button key={n} className="service" onClick={() => { pick(n); toForm() }}><span className="symbol" aria-hidden="true">{icon}</span><h3>{title}</h3><p>{text}</p><span className="action">Request assistance</span></button>)}</div>
    </div></section>
    <section className="showcase"><div className="wrap"><h2>Explore the World, We Handle the Rest</h2></div></section>
    <section className="destinations" id="destinations"><div className="wrap">
      {head('Find your next escape', 'Explore the world with us.', 'Discover inspiring international and domestic destinations. Each trip can be tailored around your dates and preferences.')}
      <div className="dest-grid">{PLACES.map(([n, text, where = 'International']) => <button key={n} className="dest" onClick={() => { setActive('Holidays'); setForm(f => ({ ...f, service: 'Holidays', destination: n })); toForm() }}><span>{where}</span><div><h3>{n}</h3><p>{text}</p></div><b>Plan a trip</b></button>)}</div>
    </div></section>
    <section className="section" id="about"><div className="wrap about">
      <div><div className="small-title">About Voynexa Enterprise</div><h2>Travel with confidence.</h2>
        <p>Voynexa Enterprise helps you navigate the details of domestic and international travel — from choosing your ideal destination to arranging the essentials of your journey.</p>
        <Go to="enquiry" className="cta">Speak to us</Go></div>
      <div className="benefits">{[['Tailored journeys', 'Travel plans built around your needs.'], ['Complete assistance', 'Flights, stays, packages and documentation.'], ['Clear quotations', 'Review inclusions and conditions before booking.'], ['Domestic & global', 'Options across India and beyond.']].map(([a, b]) => <div className="benefit" key={a}><strong>{a}</strong><span>{b}</span></div>)}</div>
    </div></section>
    <section className="section enquiry" id="enquiry"><div className="wrap enquiry-grid">
      <div><div className="small-title">Start planning</div><h2>Where would you like to go?</h2><p>Share your travel preferences and send an enquiry for personalized assistance.</p></div>
      <form className="enquiry-form" onSubmit={send}><input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />
        {input('name', 'Full name', { required: true, maxLength: 100, autoComplete: 'name', placeholder: 'Your name' })}
        {input('email', 'Email', { required: true, type: 'email', autoComplete: 'email', placeholder: 'you@example.com' })}
        {input('phone', 'Phone', { type: 'tel', maxLength: 30, autoComplete: 'tel', placeholder: 'Your phone number' })}
        <div className="field"><label htmlFor="service">Service</label><select id="service" name="service" value={form.service} onChange={set}>{SERVICES.map(([n, , title]) => <option key={n} value={n}>{title}</option>)}</select></div>
        <div className="full">{input('destination', 'Destination / route', { placeholder: 'Where to?' })}</div>
        <div className="field full"><label htmlFor="details">Your requirements</label><textarea id="details" name="details" value={form.details} onChange={set} placeholder="Dates, travellers, budget and other details" /></div>
        <button className="cta" disabled={busy}>{busy ? 'Sending…' : 'Send enquiry'}</button>
        <p className="full promise">Top-tier experience without the top-tier price tag.</p>
        {msg && <div className="status" role="status">{msg}</div>}
      </form>
    </div></section>
  </div>)
}
