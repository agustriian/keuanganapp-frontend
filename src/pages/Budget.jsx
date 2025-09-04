import React, { useEffect, useMemo, useState } from 'react'
import { api } from '../services/api'

export default function Budget(){
  const [cats, setCats] = useState([])
  const [budgets, setBudgets] = useState([])
  const [month, setMonth] = useState(()=>{
    const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`
  })
  const [form, setForm] = useState({ categoryId:'', limit:'' })

  async function load(){
    const [c, b] = await Promise.all([
      api.get('/categories'),
      api.get('/budgets', { params: { year: Number(month.slice(0,4)), month: Number(month.slice(5,7)) } })
    ])
    setCats(c.data.filter(x=>x.kind==='expense'))
    setBudgets(b.data)
  }
  useEffect(()=>{ load() }, [month])

  async function save(e){
    e.preventDefault()
    await api.post('/budgets', { categoryId: Number(form.categoryId), year: Number(month.slice(0,4)), month: Number(month.slice(5,7)), limit: Number(form.limit) })
    setForm({ categoryId:'', limit:'' })
    await load()
  }

  const [from, to] = useMemo(()=>{
    const y = Number(month.slice(0,4)), m = Number(month.slice(5,7))
    const from = new Date(y, m-1, 1).toISOString().slice(0,10)
    const to   = new Date(y, m, 0).toISOString().slice(0,10)
    return [from, to]
  }, [month])

  const [spent, setSpent] = useState({})
  useEffect(()=>{
    async function calc(){
      const res = await api.get('/reports/by-category', { params: { from, to } })
      const exp = res.data.filter(d=>d.type==='expense')
      const map = {}; exp.forEach(x=> map[x.categoryId] = (map[x.categoryId]||0) + x.total )
      setSpent(map)
    }
    calc()
  }, [from, to])

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="card">
        <h2 className="text-lg font-semibold mb-3">Atur Budget Bulanan</h2>
        <div className="mb-3">
          <label className="label">Bulan</label>
          <input className="input" type="month" value={month} onChange={e=>setMonth(e.target.value)} />
        </div>
        <form className="space-y-3" onSubmit={save}>
          <div>
            <label className="label">Kategori</label>
            <select className="select" value={form.categoryId} onChange={e=>setForm(f=>({...f, categoryId:e.target.value}))}>
              <option value="">-- pilih --</option>
              {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Limit</label>
            <input className="input" type="number" value={form.limit} onChange={e=>setForm(f=>({...f, limit:e.target.value}))} required />
          </div>
          <button className="btn" type="submit">Simpan</button>
        </form>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold mb-3">Progress Budget</h2>
        <div className="space-y-3">
          {budgets.map(b => {
            const s = spent[b.categoryId] || 0
            const pct = Math.min(100, Math.round((s/b.limit)*100))
            return (
              <div key={b.id}>
                <div className="flex justify-between text-sm mb-1">
                  <div>{b.category?.name}</div>
                  <div>{Math.round(s).toLocaleString()} / {Math.round(Number(b.limit)).toLocaleString()}</div>
                </div>
                <div className="w-full h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className={`h-3 ${pct<80?'bg-green-500':pct<100?'bg-amber-500':'bg-red-600'}`} style={{width: pct+'%'}} />
                </div>
              </div>
            )
          })}
          {budgets.length === 0 && <div className="text-slate-500">Belum ada budget untuk bulan ini.</div>}
        </div>
      </div>
    </div>
  )
}
