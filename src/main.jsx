import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Categories from './pages/Categories'
import Account from './pages/Account'
import Budget from './pages/Budget'
import Bills from './pages/Bills'
import { useEffect, useState } from 'react'
import { registerSW } from './pwa/registerSW'
import AppShell from './components/AppShell'

registerSW()

function useAuth() {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('app_user')
    const token = localStorage.getItem('token')
    return raw && token ? JSON.parse(raw) : null
  })
  async function login(email, password){
    const res = await (await import('./services/api')).api.post('/auth/login',{email,password})
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('app_user', JSON.stringify(res.data.user))
    setUser(res.data.user)
  }
  async function register(name, email, password){
    const res = await (await import('./services/api')).api.post('/auth/register',{name,email,password})
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('app_user', JSON.stringify(res.data.user))
    setUser(res.data.user)
  }
  function logout(){
    localStorage.removeItem('token')
    localStorage.removeItem('app_user')
    setUser(null)
  }
  return { user, login, register, logout }
}

function AuthPage({ onLogin, onRegister }){
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('demo@demo.dev')
  const [password, setPassword] = useState('demo123')
  const [loading, setLoading] = useState(false)
  async function submit(e){
    e.preventDefault()
    try{
      setLoading(true)
      if (mode === 'login') await onLogin(email, password)
      else await onRegister(name, email, password)
    }catch(err){
      alert('Auth error: ' + (err?.response?.data?.message || err.message))
    }finally{
      setLoading(false)
    }
  }
  return (
    <div className="min-h-screen hero flex items-center justify-center">
      <div className="card-lg w-full max-w-md">
        <h1 className="text-2xl font-extrabold mb-2">{mode==='login' ? 'Masuk' : 'Daftar'} Keuangan</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">Coba akun demo: <b>demo@demo.dev / demo123</b></p>
        <form className="space-y-3" onSubmit={submit}>
          {mode==='register' && (
            <div>
              <label className="label">Nama</label>
              <input className="input" value={name} onChange={e=>setName(e.target.value)} />
            </div>
          )}
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="label">Password</label>
            <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
          </div>
          <button className="btn w-full" type="submit" disabled={loading}>
            {loading ? 'Memproses...' : (mode==='login'?'Masuk':'Daftar')}
          </button>
        </form>
        <div className="mt-3 text-sm text-center">
          {mode==='login' ? (
            <button className="underline" onClick={()=>setMode('register')}>Belum punya akun? Daftar</button>
          ) : (
            <button className="underline" onClick={()=>setMode('login')}>Sudah punya akun? Masuk</button>
          )}
        </div>
      </div>
    </div>
  )
}

function AppLayout() {
  const { user, login, register, logout } = useAuth()
  useEffect(()=>{
    const theme = localStorage.getItem('theme') || 'light'
    if (theme === 'dark') document.documentElement.classList.add('dark')
  }, [])

  if (!user) return <AuthPage onLogin={login} onRegister={register} />

  return (
    <AppShell user={user}>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/categories" element={<Categories />} />
        <Route path="/budget" element={<Budget />} />
        <Route path="/bills" element={<Bills />} />
        <Route path="/account" element={<Account />} />
      </Routes>
    </AppShell>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  </React.StrictMode>,
)
