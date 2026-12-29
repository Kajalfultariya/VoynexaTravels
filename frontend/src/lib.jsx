import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
export const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
export const TAGS = ['weather', 'budget', 'water', 'festivals']
const ROWS = `en|GB|English|English|Home|Destinations|Flights|Travel Guides|Contact
es|ES|Spanish|Español|Inicio|Destinos|Vuelos|Guías de viaje|Contacto
fr|FR|French|Français|Accueil|Destinations|Vols|Guides de voyage|Contact
de|DE|German|Deutsch|Start|Reiseziele|Flüge|Reiseführer|Kontakt
it|IT|Italian|Italiano|Home|Destinazioni|Voli|Guide di viaggio|Contatti
pt|PT|Portuguese|Português|Início|Destinos|Voos|Guias de viagem|Contato
ru|RU|Russian|Русский|Главная|Направления|Авиабилеты|Путеводители|Контакты
zh|CN|Chinese|中文|首页|目的地|机票|旅行指南|联系我们
ja|JP|Japanese|日本語|ホーム|旅行先|航空券|旅行ガイド|お問い合わせ
ko|KR|Korean|한국어|홈|여행지|항공권|여행 가이드|문의
ar|SA|Arabic|العربية|الرئيسية|الوجهات|الرحلات|أدلة السفر|اتصل بنا
nl|NL|Dutch|Nederlands|Home|Bestemmingen|Vluchten|Reisgidsen|Contact
he|IL|Hebrew|עברית|בית|יעדים|טיסות|מדריכי טיולים|צור קשר
tr|TR|Turkish|Türkçe|Ana Sayfa|Destinasyonlar|Uçuşlar|Gezi Rehberleri|İletişim
pl|PL|Polish|Polski|Strona główna|Kierunki|Loty|Przewodniki|Kontakt
id|ID|Indonesian|Indonesia|Beranda|Destinasi|Penerbangan|Panduan Wisata|Kontak
th|TH|Thai|ไทย|หน้าแรก|จุดหมายปลายทาง|เที่ยวบิน|คู่มือท่องเที่ยว|ติดต่อ
vi|VN|Vietnamese|Tiếng Việt|Trang chủ|Điểm đến|Chuyến bay|Cẩm nang du lịch|Liên hệ`.split('\n').map(r => r.split('|'))
export const LANGS = ROWS.map(([code, cc, name, native]) => ({ code, name, native,
  flag: String.fromCodePoint(...[...cc].map(c => 127397 + c.charCodeAt())) }))
export const T = Object.fromEntries(ROWS.map(([code, , , , Home, Destinations, Flights, Guides, Contact]) =>
  [code, { Home, Destinations, Flights, Guides, Contact }]))
export async function api(path, body) {
  const token = localStorage.getItem('token')
  const res = await fetch('/api' + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  })
  if (!res.ok) {
    const { detail } = await res.json().catch(() => ({}))
    throw Object.assign(new Error(res.status >= 500 ? 'Cannot reach the server or database. Check that the backend is running.' : typeof detail === 'string' ? detail : 'Request failed. Please check the fields and try again.'), { status: res.status })
  }
  return res.json()
}
export function useApi(path) {
  const [state, set] = useState({ data: [], msg: 'Loading…' })
  useEffect(() => {
    let live = true
    api(path).then(d => live && set({ data: d, msg: d.length ? '' : 'Nothing here yet. Please check back soon.' }))
      .catch(e => live && set({ data: [], msg: e.message }))
    return () => { live = false }
  }, [path])
  return state
}
export function EnquiryForm({ kind, fields = [], defaults = {} }) {
  const [msg, setMsg] = useState('')
  async function submit(e) {
    e.preventDefault()
    const form = e.target
    const { name, email, phone, ...details } = Object.fromEntries(new FormData(form))
    try { await api('/enquiries', { kind, name, email, phone, details }); form.reset(); setMsg('Sent. We will contact you soon.') }
    catch (err) { setMsg(err.message) }
  }
  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px' }} />
      <input className="field" name="name" placeholder="Full name" required />
      <input className="field" name="email" type="email" placeholder="Email" required />
      <input className="field" name="phone" placeholder="Phone / WhatsApp" />
      {fields.map(([n, label, type = 'text']) => <label key={n} className="text-sm">{label}<input className="field" name={n} type={type} defaultValue={defaults[n]} required /></label>)}
      <textarea className="field sm:col-span-2" name="message" placeholder="Anything else?" rows="3" />
      <button className="btn sm:col-span-2">Send enquiry</button>
      <p role="status">{msg}</p>
    </form>
  )
}
export function Cards({ path }) {
  const { data, msg } = useApi(path)
  return (<>
    {msg && <div className="rounded-xl border border-cyan-200 bg-cyan-100 px-4 py-6 text-center text-cyan-900">
      <h3 className="text-2xl font-medium">{msg.startsWith('Nothing') ? 'No destinations available yet' : msg}</h3>
      {msg.startsWith('Nothing') && <p className="mt-2">Please check back soon.</p>}
    </div>}
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {data.map(d => (
        <article key={d.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {d.image_url && <img src={d.image_url} alt={d.name} className="h-48 w-full object-cover" />}
          <div className="p-5">
            <h3 className="text-xl font-bold">{d.name}, {d.country}</h3>
            <p className="my-2 text-slate-600">{d.description}</p>
            <Link to={`/contact?trip=${encodeURIComponent(d.name)}`} className="cap brand-bg mt-2 inline-block rounded-full px-5 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:shadow-lg">Send Enquiry for price</Link>
          </div>
        </article>
      ))}
    </div>
  </>)
}