import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FaGlobe, FaCompass, FaCalendarCheck, FaTimes, FaArrowRight, FaMapMarkedAlt, FaHeadset, FaTags, FaPaperPlane, FaPlane, FaInfoCircle, FaShieldAlt, FaPlaneDeparture, FaSpinner, FaWhatsapp, FaPhoneAlt, FaEnvelope, FaClock, FaLock } from 'react-icons/fa'
import { api, useApi, Cards, EnquiryForm, TAGS } from './lib'

const Page = ({ title, children }) => <section className="wrap"><h1 className="mb-6 text-4xl font-extrabold">{title}</h1>{children}</section>

function Hero({ title, text, children }) {
  return (
    <section className="brand-bg px-4 py-12 text-center md:py-20 text-white">
      <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-5 py-2 text-sm font-semibold"><FaCompass className="text-[#e8c766]" />Handpicked Destinations</span>
      <h1 className="mt-7 text-3xl font-bold drop-shadow-lg sm:text-4xl md:text-[3.2rem]">{title}</h1>
      <div className="mx-auto my-5 h-1 w-[70px] rounded bg-gradient-to-r from-[#e8c766] to-white" />
      <p className="mx-auto max-w-xl text-lg text-white/90">{text}</p>
      {children}
    </section>
  )
}
const rand = (min, max) => Math.random() * (max - min) + min
function HomeHero() {
  const hero = useRef(null)
  const [particles] = useState(() => Array.from({ length: innerWidth < 768 ? 12 : 24 }, () => ({
    '--size': rand(2, 5).toFixed(1) + 'px', '--left': rand(0, 100).toFixed(1) + '%', '--duration': rand(9, 17).toFixed(1) + 's',
    '--delay': rand(-14, 0).toFixed(1) + 's', '--drift': rand(-30, 30).toFixed(0) + 'px' })))
  useEffect(() => {
    const el = hero.current, blobs = el.querySelectorAll('.hero-blob')
    if (!matchMedia('(pointer: fine)').matches) return
    const move = e => {
      const r = el.getBoundingClientRect()
      blobs.forEach((b, i) => { const k = [0.02, 0.035, 0.05][i]; b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * k}px, ${(e.clientY - r.top - r.height / 2) * k}px)` })
    }
    const leave = () => blobs.forEach(b => { b.style.transform = '' })
    el.addEventListener('mousemove', move); el.addEventListener('mouseleave', leave)
    return () => { el.removeEventListener('mousemove', move); el.removeEventListener('mouseleave', leave) }
  }, [])
  return (
    <section ref={hero} className="hero-section">
      {[1, 2, 3].map(n => <div key={n} className={`hero-blob hero-blob-${n}`}><div className="hero-blob-inner" /></div>)}
      <div className="hero-particles" aria-hidden="true">{particles.map((st, i) => <span key={i} className="hero-particle" style={st} />)}</div>
      <div className="hero-content">
        <h1>{['Every', 'journey.', 'Extraordinary.'].map((w, i) =>
          <span key={w}><span className={`hero-word${w === 'Extraordinary.' ? ' accent' : ''}`} style={{ '--wd': i * 0.12 + 's' }}>{w}</span>{' '}</span>)}</h1>
        <p className="fade-in-up">From your first flight to your next unforgettable escape, we help you plan travel that feels truly yours.</p>
        <Link to="/destinations" className="btn-explore fade-in-up">Explore Destinations <FaArrowRight className="ms-2 inline" /></Link>
      </div>
    </section>
  )
}
export function Home() {
  const title = (h, p) => <div className="mb-12 text-center"><h2 className="mb-3 text-[2.5rem] font-bold text-[#333]">{h}</h2><p className="text-lg text-[#666]">{p}</p></div>
  return (<>
    <HomeHero />
    <section className="shell py-16">
      {title('Popular Destinations', 'Handpicked travel experiences just for you')}
      <Cards path="/destinations" />
      <div className="mt-8 text-center"><Link to="/destinations" className="brand-bg inline-block rounded-full px-6 py-2.5 text-white">View All Destinations <FaArrowRight className="ms-2 inline" /></Link></div>
    </section>
    <section className="bg-[#f8f9fa] py-16"><div className="shell">
      {title('Why Choose Voynexa?', 'Your journey, our passion')}
      <div className="grid gap-6 text-center md:grid-cols-3">
        {[[FaMapMarkedAlt, 'Handpicked Destinations', "Carefully curated travel experiences to the world's most beautiful places"], [FaHeadset, '24/7 Support', 'Our travel experts are always here to help you plan your perfect trip'], [FaTags, 'Best Prices', 'Competitive pricing with no hidden fees, guaranteed best value']].map(([Icon, h, t]) =>
          <div key={h} className="p-8"><Icon className="mx-auto mb-4 text-5xl text-[#9a7416]" /><h3 className="mb-3 text-xl font-semibold">{h}</h3><p>{t}</p></div>)}
      </div>
    </div></section>
    <section className="shell py-16 text-center">
      <h2 className="mb-4 text-3xl font-bold">Ready to Start Your Journey?</h2>
      <p className="mb-6 text-xl">Contact us today and let's plan your dream vacation</p>
      <Link to="/contact" className="btn-explore">Get in Touch <FaPaperPlane className="ms-2 inline" /></Link>
    </section>
  </>)
}
export function Destinations() {
  const [params, setParams] = useSearchParams()
  const month = Number(params.get('month'))
  const name = month >= 1 && month <= 12 && new Date(2026, month - 1).toLocaleString('en', { month: 'long' })
  const query = params.toString()
  return (<>
    <Hero title="All Destinations" text="Choose your next adventure from our collection of amazing places" />
    <div className="shell py-16">
      {name && <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:justify-between rounded-lg border-s-4 border-[#14213d] bg-[#f7f1e1] px-4 py-4 sm:px-8 sm:py-6">
        <span className="flex items-center gap-2"><FaCalendarCheck />Showing best destinations for <b className="text-[#14213d]">{name}</b></span>
        <button onClick={() => setParams({})} className="flex items-center gap-1 font-semibold text-[#9a7416]"><FaTimes />Clear filter</button>
      </div>}
      <Cards key={query} path={'/destinations?' + query} />
      <h2 className="mb-4 mt-12 text-2xl font-bold">Ask about a trip</h2>
      <EnquiryForm kind="trip" fields={[['destination', 'Destination']]} />
    </div>
  </>)
}
const WIDGET = 'https://tpwdgt.com/content?currency=inr&trs=559641&shmarker=761564&powered_by=true&locale=en&show_header=true&limit=7&primary_color=00AE98&results_background_color=7A76C8&form_background_color=7A76C8&campaign_id=111&promo_id=4478'
// The partner widget draws its own results; we keep one "Powered by" line and swap its empty screen for our trending cards.
function tidyWidget(el) {
  const text = n => n.textContent.replace(/\s+/g, ' ').trim()
  const leaves = [...el.querySelectorAll('*')].filter(n => /^powered by\b/i.test(text(n)) && text(n).length < 40 && ![...n.children].some(c => /^powered by\b/i.test(text(c))))
  const seen = new Set()
  leaves.forEach(n => { const k = text(n).toLowerCase(); seen.has(k) ? (n.style.display = 'none') : seen.add(k) })
  // The widget's own trending block repeats our cards, so hide it (never the search form).
  const heads = [...el.querySelectorAll('*')].filter(n => !n.children.length && /^(trending|popular) (destinations|directions)$/i.test(text(n)))
  heads.forEach(head => {
    for (let box = head.parentElement; box && box !== el; box = box.parentElement) {
      if (box.querySelector('input, select, form')) break
      if (box.querySelectorAll('img, a, button, [style*="background-image"]').length >= 3) { box.style.display = 'none'; break }
    }
  })
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    if (!/couldn.t find your trip/i.test(t.nodeValue)) continue
    let box = t.parentElement
    while (box.parentElement && box.parentElement !== el && !(box.querySelector('svg, img') && text(box).length < 300)) box = box.parentElement
    if (box !== el && !box.querySelector('input, select, button')) box.style.display = 'none'
    break
  }
}
function FlightWidget() {
  const box = useRef(null)
  useEffect(() => {
    const el = box.current
    if (!el.querySelector('script')) {
      const sc = document.createElement('script')
      sc.async = true; sc.charset = 'utf-8'; sc.src = WIDGET
      el.appendChild(sc)
    }
    const watch = new MutationObserver(() => tidyWidget(el))
    watch.observe(el, { childList: true, subtree: true, characterData: true })
    return () => watch.disconnect()
  }, [])
  return (<>
    <div ref={box} className="tp-box min-h-[120px]" />
    <Trending />
  </>)
}
const TRENDING = [ // images are in public/trending/<name>.jpg
  ['Denpasar', 'denpasar'], ['Dubai', 'dubai'], ['New Delhi', 'new-delhi'], ['Hanoi', 'hanoi'],
  ['Mumbai', 'mumbai'], ['Toronto', 'toronto'], ['Bengaluru', 'bengaluru'],
]
function Trending() {
  const pick = city => {
    dispatchEvent(new CustomEvent('flight-to', { detail: city }))
    setTimeout(() => document.getElementById('flight-enquiry')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50)
  }
  return (
    <div className="rounded-lg bg-[#9a7416] p-3 sm:p-6">
      <h2 className="mb-5 text-center text-xl font-bold text-white sm:text-2xl">Trending Destinations</h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {TRENDING.map(([city, file], i) => (
          <button key={city} onClick={() => pick(city)} className={`group relative h-64 overflow-hidden rounded-lg bg-[#9a7416] text-start text-white sm:h-80 ${i === 1 ? 'col-span-2' : ''}`}>
            <img src={`/trending/${file}.jpg`} alt="" loading="lazy" onError={e => { e.currentTarget.style.display = 'none' }} className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105" />
            <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/10" />
            <span className="absolute inset-x-4 bottom-4">
              <span className="block text-2xl font-bold sm:text-3xl">{city}</span>
              <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur sm:text-sm">Send Enquiry for best fare <FaArrowRight className="text-[10px]" /></span>
            </span>
          </button>
        ))}
      </div>
      <p className="mt-4 text-center text-sm text-white/85">Tap a city, send your enquiry and we'll reply with the best fare.</p>
    </div>
  )
}
function FlightEnquiry() {
  const [open, setOpen] = useState(false)
  const [to, setTo] = useState('')
  useEffect(() => {
    const on = e => { setTo(e.detail); setOpen(true) }
    addEventListener('flight-to', on)
    return () => removeEventListener('flight-to', on)
  }, [])
  const [state, setState] = useState({ sending: false, msg: '' })
  const form = useRef(null)
  const today = new Date().toISOString().split('T')[0]
  async function submit(e) {
    e.preventDefault()
    const { name, email, phone, from, to, travel_date, num_people, message, website = '' } = Object.fromEntries(new FormData(e.target))
    setState({ sending: true, msg: '' })
    try {
      await api('/enquiries', { kind: 'flight', name, email, phone, details: { destination: `Flight: ${from.trim()} → ${to.trim()}`, travel_date, num_people, message, website } })
      form.current.reset(); setTo('')
      setState({ sending: false, msg: 'Thank you! We will get back to you with a better fare soon.' })
    } catch (err) { setState({ sending: false, msg: err.message }) }
  }
  const input = 'w-full rounded-[10px] border-2 border-[#e5e5f0] px-3.5 py-2.5 outline-none focus:border-[#9a7416] focus:ring-4 focus:ring-[#9a7416]/15'
  const label = 'mb-1.5 block text-sm font-semibold text-[#444]'
  return (
    <div id="flight-enquiry" className="mx-auto mt-12 max-w-[1140px]">
      <div className="brand-bg flex flex-col items-start justify-between gap-6 rounded-[20px] p-6 text-white sm:flex-row sm:items-center sm:px-9 sm:py-8">
        <div>
          <h3 className="mb-1 flex items-center gap-2 text-xl font-bold"><FaTags />Didn't find a cheap enough flight?</h3>
          <p className="max-w-[480px] text-white/85">Tell us your route and dates - our team will hunt down a better fare for you, no extra charge.</p>
        </div>
        <button onClick={() => setOpen(!open)} aria-expanded={open} className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-white px-7 py-3.5 font-bold text-[#9a7416] transition hover:-translate-y-0.5 hover:shadow-xl sm:w-auto">
          <FaPlaneDeparture />Get a Cheaper Flight</button>
      </div>
      {open && (
        <form ref={form} onSubmit={submit} className="mt-5 grid gap-4 rounded-[20px] bg-white p-5 shadow-xl sm:p-8 md:grid-cols-6"><input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />
          <label className={`md:col-span-3 ${label}`}>Full Name<input name="name" required minLength={2} maxLength={100} className={`${input} mt-1.5 font-normal`} /></label>
          <label className={`md:col-span-3 ${label}`}>Email<input name="email" type="email" required className={`${input} mt-1.5 font-normal`} /></label>
          <label className={`md:col-span-3 ${label}`}>Phone / WhatsApp<input name="phone" placeholder="+91 9876543210" required pattern="\+?[0-9\s\-\(\)]{10,20}" title="10 to 20 digits, with an optional +" className={`${input} mt-1.5 font-normal`} /></label>
          <div className={`grid grid-cols-2 gap-4 text-sm font-semibold text-[#444] md:col-span-3`}>
            <span>From<input name="from" placeholder="e.g. Delhi" required className={`${input} mt-1.5 font-normal`} /></span>
            <span>To<input key={to} name="to" defaultValue={to} placeholder="e.g. Bali" required className={`${input} mt-1.5 font-normal`} /></span>
          </div>
          <label className={`md:col-span-3 ${label}`}>Preferred Travel Date<input name="travel_date" type="date" min={today} className={`${input} mt-1.5 font-normal`} /></label>
          <label className={`md:col-span-3 ${label}`}>Number of Travelers<input name="num_people" type="number" min="1" max="50" defaultValue="1" required className={`${input} mt-1.5 font-normal`} /></label>
          <label className={`md:col-span-6 ${label}`}>Anything else? (preferred airline, timing, budget...)<textarea name="message" rows="2" maxLength={1000} className={`${input} mt-1.5 font-normal`} /></label>
          <div className="md:col-span-6">
            <button disabled={state.sending} className="brand-bg inline-flex items-center gap-2 rounded-full px-8 py-3.5 font-bold text-white transition hover:-translate-y-0.5 hover:shadow-xl disabled:opacity-70">
              {state.sending ? <><FaSpinner className="animate-spin" />Sending...</> : <><FaPaperPlane />Find Me a Cheaper Flight</>}</button>
            <p role="status" className="mt-3">{state.msg}</p>
          </div>
        </form>
      )}
    </div>
  )
}
export function Flights() {
  return (<>
    <section className="flights-header">
      <div className="relative z-10 mx-auto max-w-[1320px] px-4">
        <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/15 px-[18px] py-1.5 text-[.82rem] font-semibold backdrop-blur"><FaPlane className="text-[#e8c766]" />Flight Enquiry</span>
        <h1 className="mb-3 text-3xl font-bold [text-shadow:0_3px_14px_rgb(0_0_0/.25)] sm:text-[2.9rem]">Flight Enquiries</h1>
        <p className="mx-auto max-w-[560px] text-lg text-white/90">Tell us your route and dates, and our team will send you fare options</p>
      </div>
    </section>
    <section className="bg-gradient-to-b from-[#f7f6fb] to-white pb-20">
      <div className="shell">
        <div className="relative z-10 -mx-3 -mt-10 rounded-xl bg-white p-2 shadow-[0_20px_50px_rgb(40_25_80/.15)] sm:mx-auto sm:-mt-14 sm:max-w-[1140px] sm:rounded-[20px] sm:p-8"><Trending />{/* flight search hidden: use <FlightWidget /> here to restore it */}</div>
        <div className="mx-auto mt-14 grid max-w-[900px] gap-6 text-center sm:grid-cols-3">
          {[[FaTags, 'Fare Options', 'We look for fares that suit your dates and budget'], [FaShieldAlt, 'Booking Support', 'We confirm the price and terms with you before you pay'], [FaHeadset, 'Need Help?', "Reach us on WhatsApp and we'll help plan your trip"]].map(([Icon, h, t]) =>
            <div key={h} className="p-4"><Icon className="grad-text mx-auto mb-3 text-3xl" /><h4 className="mb-1 font-semibold text-[#333]">{h}</h4><p className="text-sm text-[#777]">{t}</p></div>)}
        </div>
        <FlightEnquiry />
      </div>
    </section>
  </>)
}
export function Guides({ t }) {
  const { data, msg } = useApi('/guides')
  return <Page title={t.Guides}><p>{msg}</p>
    {data.map(g => <details key={g.id} className="border-b py-4"><summary className="cursor-pointer text-xl font-semibold">{g.title}</summary><p className="mt-3 whitespace-pre-line">{g.body}</p></details>)}
  </Page>
}
const SELECTS = {
  trip_type: ['Trip Type', 'What kind of experience are you looking for?', ['🏔️ Adventure & Trekking', '💑 Honeymoon', '👨‍👩‍👧 Family Vacation', '🎉 Friends Trip', '🎒 Solo Travel', '🏛️ Cultural & Heritage', '🏖️ Beach & Relaxation', '✨ Luxury Getaway', '💼 Business Trip']],
  budget: ['Budget per Person', 'Helps us tailor the perfect package', ['💰 Economy (Under ₹30,000/person)', '💵 Standard (₹30,000 - ₹75,000/person)', '💎 Premium (₹75,000 - ₹1,50,000/person)', '👑 Luxury (₹1,50,000+/person)', '🤷 Flexible / Not sure yet']],
  source: ['How did you hear about us?', '', ['🔍 Google Search', '📸 Instagram', '👥 Facebook', '💬 WhatsApp', '👋 Friend / Referral', '🌐 Other']],
}
const box = 'mt-2 w-full rounded-xl border-2 border-slate-200 bg-white px-4 py-3 font-normal'

const Field = ({ label, hint, required, wide, children }) => <label className={`block font-medium ${wide}`}>{label}{required && <span className="text-red-500"> *</span>}{children}{hint && <span className="mt-1 block text-sm font-normal text-slate-500">{hint}</span>}</label>
const Group = ({ title, children }) => <fieldset className="mt-8"><legend className="w-full border-b-2 border-[#f7f1e1] pb-2 text-lg font-semibold text-[#9a7416]">{title}</legend><div className="mt-5 grid gap-5 sm:grid-cols-6">{children}</div></fieldset>
const Info = ({ icon: Icon, title, children }) => <div className="mt-7 flex gap-4"><Icon className="mt-1 shrink-0 text-2xl text-[#9a7416]" /><div className="min-w-0 break-words"><h3 className="mb-2 text-xl font-semibold">{title}</h3>{children}</div></div>

export function Contact() {
  const [params] = useSearchParams()
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [count, setCount] = useState(0)
  const env = import.meta.env
  const phone = env.VITE_PHONE || '+917600701956'
  const mail = (env.VITE_EMAIL || 'info@voynexa.com').trim()
  const wa = `https://wa.me/${env.VITE_WHATSAPP || '917600701956'}?text=${encodeURIComponent("Hi Voynexa, I'm interested in planning a trip")}`
  const today = new Date().toLocaleDateString('en-CA')

  async function submit(e) {
    e.preventDefault()
    const form = e.target
    const { name, email, phone, ...details } = Object.fromEntries(new FormData(form))
    setBusy(true); setMsg('')
    try { await api('/enquiries', { kind: 'contact', name, email, phone, details }); form.reset(); setCount(0); setMsg('Sent. We will contact you soon.') }
    catch (err) { setMsg(err.message) }
    setBusy(false)
  }
  const input = (name, label, props, hint, wide = 'sm:col-span-3') =>
    <Field label={label} hint={hint} required={props.required} wide={wide}><input name={name} className={box} {...props} /></Field>
  const select = (name, required, wide = 'sm:col-span-3') => {
    const [label, hint, options] = SELECTS[name]
    return <Field label={label} hint={hint} required={required} wide={wide}><select name={name} required={required} className={box}><option value="">---------</option>{options.map(o => <option key={o}>{o}</option>)}</select></Field>
  }

  return (<>
    <section className="brand-bg px-4 py-16 text-center text-white">
      <h1 className="text-4xl font-bold md:text-6xl">Plan Your Dream Trip</h1>
      <p className="mt-4 text-lg">Tell us your travel dreams — we'll craft the perfect journey ✨</p>
    </section>
    <div className="shell grid items-stretch gap-8 py-12 lg:grid-cols-[2fr_1fr]">
      <form onSubmit={submit} className="min-w-0 rounded-2xl bg-white p-5 shadow-xl sm:p-12"><input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />
        <h2 className="flex items-center gap-3 text-3xl font-semibold"><FaPaperPlane className="shrink-0" />Tell us about your trip</h2>
        <Group title="👤 Your Details">
          {input('name', 'Full Name', { required: true, minLength: 2, maxLength: 100, placeholder: 'e.g., Rohit Sharma' })}
          {input('email', 'Email Address', { required: true, type: 'email', placeholder: 'your.email@example.com' })}
          {input('phone', 'Phone / WhatsApp Number', { required: true, type: 'tel', pattern: '[+0-9 \\(\\)\\-]{10,20}', placeholder: '+91 9876543210' }, "We'll contact you on this number for booking updates", 'sm:col-span-6')}
        </Group>
        <Group title="✈️ Trip Details">
          {input('destination', 'Destination', { required: true, defaultValue: params.get('trip') || '', placeholder: 'e.g., Bali, Andaman, Kashmir' }, 'Where do you want to go?')}
          {input('travel_date', 'Travel Start Date', { required: true, type: 'date', min: today }, 'Select your preferred start date')}
          {input('duration', 'Duration (days)', { required: true, type: 'number', min: 1, max: 60, defaultValue: 5 }, '', 'sm:col-span-2')}
          {input('adults', 'Adults', { required: true, type: 'number', min: 1, defaultValue: 1 }, '', 'sm:col-span-2')}
          {input('children', 'Children', { type: 'number', min: 0, defaultValue: 0 }, 'Under 12 years', 'sm:col-span-2')}
        </Group>
        <Group title="🎯 Your Preferences">
          {select('trip_type', true)}
          {select('budget', true)}
          {select('source', false, 'sm:col-span-6')}
        </Group>
        <Group title="💬 Anything Else?">
          <Field label="Special Requests or Requirements" wide="sm:col-span-6" hint="Dietary preferences, accessibility needs, celebration plans, etc.">
            <textarea name="message" rows="5" maxLength="1000" onChange={e => setCount(e.target.value.length)} className={box} placeholder="Any special requirements? Dietary preferences, accessibility, celebration ideas, etc." />
            <span className="block text-end text-sm font-normal text-slate-400">{count} / 1000</span>
          </Field>
        </Group>
        <button disabled={busy} className="brand-bg mt-4 flex w-full items-center justify-center gap-2 rounded-full py-4 text-lg font-semibold text-white disabled:opacity-60"><FaPaperPlane />{busy ? 'Submitting your Enquiry…' : 'Submit Enquiry'}</button>
        <p role="status" className="mt-3 text-center font-medium">{msg}</p>
        <p className="mt-2 text-center text-slate-500"><FaLock className="me-2 inline" />Your information is safe and will only be used to plan your trip</p>
      </form>
      <aside className="min-w-0 rounded-2xl bg-slate-50 p-6 sm:p-10">
        <h2 className="text-2xl font-semibold">Get in Touch</h2>
        <Info icon={FaPhoneAlt} title="Phone"><a href={`tel:${phone}`}>{phone}</a></Info>
        <Info icon={FaEnvelope} title="Email"><a href={`mailto:${mail}`}>{mail}</a></Info>
        <Info icon={FaGlobe} title="Website"><a href="https://www.voynexa.com">www.voynexa.com</a></Info>
        <Info icon={FaWhatsapp} title="WhatsApp">
          <p className="mb-5">Chat with us instantly</p>
          <a href={wa} target="_blank" rel="noopener noreferrer" className="chat-now"><FaWhatsapp className="text-2xl" />Chat Now</a>
        </Info>
        <Info icon={FaClock} title="Working Hours"><p>Monday - Saturday<br />9:00 AM - 8:00 PM IST</p></Info>
        <Info icon={FaShieldAlt} title="Why Choose Us?">
          <ul>{['Handpicked destinations', 'Personalized itineraries', '24/7 travel support', 'Best price guarantee'].map(x => <li key={x}>✓ {x}</li>)}</ul>
        </Info>
      </aside>
    </div>
  </>)
}
const LEGAL = {
  'Privacy policy': [
    ['What we collect', 'The name, email address, phone number and trip details you send through our forms. If you create an account, we also store your name, email and an encrypted (hashed) password.'],
    ['Why we use it', 'To reply to your enquiry, prepare quotes and arrange the services you ask for.'],
    ['Who we share it with', 'Airlines, hotels, visa and transport providers when needed for your request, and the companies that host our website and database. We do not sell your information.'],
    ['Storage in your browser', 'When you sign in, a login token is saved in your browser and removed when you sign out.'],
    ['Your choices', 'You can ask us to see, correct or delete your information by writing to info@voynexa.com.'],
  ],
  'Terms and conditions': [
    ['Bookings and payment', 'A booking is confirmed only after we send written confirmation and receive the required payment.'],
    ['Prices', 'Quotes may change until confirmed, depending on airline, hotel and exchange rates.'],
    ['Cancellations and refunds', 'Charges depend on the airline, hotel and other suppliers, plus our service fee. We will tell you the applicable terms before you pay.'],
    ['Travel documents', 'Travellers are responsible for valid passports, visas and health documents. Visa approval is decided by the authorities and is not guaranteed.'],
    ['Third-party services', 'Flights, stays and transport are provided by suppliers under their own terms.'],
    ['Changes and delays', 'We will help with rebooking, but we do not control delays caused by weather, strikes or government action.'],
    ['Contact', 'info@voynexa.com, +91 76007 01956'],
  ],
}
export const Legal = ({ title }) => <Page title={title}>{LEGAL[title].map(([h, p]) => <div key={h} className="mb-5"><h2 className="mb-1 text-xl font-semibold">{h}</h2><p>{p}</p></div>)}</Page>

export function NotFound() {
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'; meta.content = 'noindex'
    document.head.appendChild(meta)
    return () => meta.remove()
  }, [])
  return <Page title="Page not found"><Link to="/" className="underline">Back to the home page</Link></Page>
}

// One [label, value] pair per line, with empty values left out
function detailLines(details = {}) {
  const label = k => (k === 'num_people' ? 'Travellers' : k[0].toUpperCase() + k.slice(1).replace('_', ' '))
  const lines = Object.entries(details).flatMap(([key, value]) => {
    if (!value) return []
    // The home page form packs several "Label: value" lines into "details"
    if (key === 'details') return String(value).split('\n').map(line => {
      const [k, ...rest] = line.split(': ')
      return rest.length ? [k, rest.join(': ')] : ['Note', line]
    })
    return [[label(key), String(value)]]
  })
  const seen = new Set()
  return lines.filter(([key]) => {
    const normalized = key.toLowerCase()
    if (seen.has(normalized)) return false
    seen.add(normalized)
    return true
  })
}
export function Admin() {
  const [rows, setRows] = useState([])
  const [msg, setMsg] = useState('Loading…')
  const load = () => api('/admin/enquiries').then(r => { setRows(r); setMsg(`${r.length} ${r.length === 1 ? 'Enquiry' : 'Enquiries'}`) }).catch(e => setMsg(e.message))
  useEffect(() => { load() }, [])
  async function add(e, type) {
    e.preventDefault()
    const form = e.target, d = Object.fromEntries(new FormData(form))
    if (type === 'destinations') {
      d.price = Number(d.price)
      d.months = d.months.split(',').map(Number).filter(Boolean)
      d.tags = d.tags.split(',').map(x => x.trim()).filter(Boolean)
    }
    try { await api('/admin/' + type, d); form.reset(); setMsg('Saved') } catch (err) { setMsg(err.message) }
  }
  const inputs = names => names.map(n => <input key={n} name={n} placeholder={n} className="field" required={n !== 'image_url'} />)
  return <section className="mx-auto w-full max-w-[100rem] px-[50px] py-12">
    <div className="mb-6 flex items-center justify-between gap-4">
      <h1 className="text-4xl font-extrabold">Admin</h1>
    </div>
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
    <div className="min-w-0">
    <p role="status" className="mb-2 text-right text-xl font-bold text-[#10153f]">{msg}</p>
    {rows.length > 0 && <div className="overflow-x-auto rounded-lg border border-slate-300 bg-white">
      <table className="w-full min-w-[36rem] table-fixed border-collapse text-left text-sm">
        <colgroup>
          <col className="w-[10%]" />
          <col className="w-[15%]" />
          <col className="w-[30%]" />
          <col className="w-[15%]" />
          <col className="w-[30%]" />
        </colgroup>
        <thead className="bg-[#10153f] text-white"><tr>{['Type', 'Name', 'Email', 'Phone', 'Details'].map(h => <th key={h} className="px-3 py-3 font-semibold">{h}</th>)}</tr></thead>
        <tbody>{rows.map(r => {
          const details = detailLines(r.details)
          const service = details.find(([key]) => key.toLowerCase() === 'service')?.[1]
          return <tr key={r.id} className="border-t border-slate-200 align-top even:bg-slate-50">
            <td className="px-3 py-3 capitalize">{service || (r.kind === 'trip' ? 'Travel' : r.kind)}</td>
            <td className="break-words px-3 py-3 font-semibold">{r.name}</td>
            <td className="break-words px-3 py-3">{r.email}</td>
            <td className="whitespace-nowrap px-3 py-3">{r.phone}</td>
            <td className="px-3 py-3">{details.filter(([key]) => key.toLowerCase() !== 'service').map(([k, v], i) => <div key={i}><b>{k}:</b> {v}</div>)}</td>
          </tr>
        })}</tbody>
      </table>
    </div>}
    </div>
    <div>
    <form onSubmit={e => add(e, 'destinations')} className="mb-8 grid gap-3">{inputs(['name', 'country', 'description', 'image_url', 'price', 'months', 'tags'])}
      <div className="text-sm leading-relaxed">
        <span className="block"><strong>Available months:</strong> Enter month numbers separated by commas:</span>
        <span className="block">1 = January, 2 = February, 12 = December.</span>
        <span className="block"><strong>Travel tags:</strong> {TAGS.join(', ')}.</span>
      </div><button className="btn">Add destination</button></form>
    <form onSubmit={e => add(e, 'guides')} className="mb-8 grid gap-3">{inputs(['title', 'body'])}<button className="btn">Add guide</button></form>
    </div>
    </div>
  </section>
}