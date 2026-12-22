import { createContext, useContext, useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { api } from './lib'

const Ctx = createContext()
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => !!localStorage.getItem('token'))
  useEffect(() => {
    if (!localStorage.getItem('token')) return
    api('/auth/me').then(setUser)
      .catch(e => e.status === 401 && localStorage.removeItem('token'))
      .finally(() => setLoading(false))
  }, [])
  const signIn = async (mode, data) => {
    const s = await api('/auth/' + mode, data)
    localStorage.setItem('token', s.token)
    setUser(s.user)
    return s.user
  }
  const logout = () => { localStorage.removeItem('token'); setUser(null) }
  return <Ctx.Provider value={{ user, loading, signIn, logout }}>{children}</Ctx.Provider>
}

export function AdminOnly({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <p className="wrap">Loading…</p>
  if (!user) return <Navigate to="/login" replace />
  return user.role === 'admin' ? children : <p className="wrap">This page is for admins.</p>
}

export function Login() {
  const [mode, setMode] = useState('login')
  const [msg, setMsg] = useState('')
  const { signIn } = useAuth()
  const go = useNavigate()
  async function submit(e) {
    e.preventDefault()
    try {
      const u = await signIn(mode, Object.fromEntries(new FormData(e.target)))
      go(u.role === 'admin' ? '/admin' : '/')
    } catch (err) { setMsg(err.message) }
  }
  const register = mode === 'register'
  return (
    <form onSubmit={submit} className="wrap grid max-w-md gap-3">
      <h1 className="text-3xl font-extrabold">{register ? 'Create account' : 'Log in'}</h1>
      {register && <input className="field" name="name" placeholder="Full name" required />}
      <input className="field" name="email" type="email" placeholder="Email" required />
      <input className="field" name="password" type="password" placeholder="Password" minLength={register ? 8 : undefined} required />
      <button className="btn">{register ? 'Create account' : 'Log in'}</button>
      <button type="button" className="underline" onClick={() => { setMode(register ? 'login' : 'register'); setMsg('') }}>
        {register ? 'I already have an account' : 'Create a new account'}
      </button>
      <p role="alert">{msg}</p>
    </form>
  )
}
