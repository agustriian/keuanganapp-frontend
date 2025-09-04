import React, { useEffect, useState } from 'react'
import { api } from '../services/api'

export default function Categories() {
  const [cats, setCats] = useState([])
  const [name, setName] = useState('')
  const [kind, setKind] = useState('expense')

  async function load() {
    const res = await api.get('/categories')
    setCats(res.data)
  }

  useEffect(() => { load() }, [])

  async function addCat(e) {
    e.preventDefault()
    await api.post('/categories', { name, kind })
    setName('')
    await load()
  }

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="card">
        <h2 className="text-lg font-semibold mb-3">Tambah Kategori</h2>
        <form className="space-y-3" onSubmit={addCat}>
          <div>
            <label className="label">Nama</label>
            <input className="input" value={name} onChange={e=>setName(e.target.value)} required />
          </div>
          <div>
            <label className="label">Jenis</label>
            <select className="select" value={kind} onChange={e=>setKind(e.target.value)}>
              <option value="expense">Pengeluaran</option>
              <option value="income">Pemasukan</option>
            </select>
          </div>
          <button className="btn" type="submit">Simpan</button>
        </form>
      </div>
      <div className="card">
        <h2 className="text-lg font-semibold mb-3">Daftar Kategori</h2>
        <ul className="space-y-2">
          {cats.map(c => (
            <li key={c.id} className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <span>{c.name} <span className="text-xs text-slate-500">({c.kind})</span></span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
