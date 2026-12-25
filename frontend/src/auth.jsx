import { createContext, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaEye, FaEyeSlash } from 'react-icons/fa'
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
  if (!user) return <Login admin />
  return user.role === 'admin' ? children : <p className="wrap">This page is for admins.</p>
}

export function Login({ admin = false }) {
  const [mode, setMode] = useState('login')
  const [showPassword, setShowPassword] = useState(false)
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
      <h1 className="text-3xl font-extrabold">{admin ? 'Admin Sign In' : register ? 'Create account' : 'Sign In'}</h1>
      {register && <input className="field" name="name" placeholder="Full name" required />}
      <input className="field" name="email" type="email" placeholder="Email" required />
      <div className="relative">
        <input className="field pe-12" name="password" type={showPassword ? 'text' : 'password'} placeholder="Password" minLength={register ? 8 : undefined} required />
        <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}
          className="absolute inset-y-0 end-3 flex items-center text-slate-500 hover:text-slate-800">
          {showPassword ? <FaEyeSlash /> : <FaEye />}
        </button>
      </div>
      <button className="btn">{register ? 'Create Account' : 'Sign In'}</button>
      <button type="button" className={register ? 'underline' : 'hidden'} onClick={() => { setMode(register ? 'login' : 'register'); setMsg('') }}>
        {register ? 'I Already Have An Account' : 'Create A New Account'}
      </button>
      <p role="alert">{msg}</p>
    </form>
  )
}
