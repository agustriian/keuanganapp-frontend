import React, { useEffect, useState } from 'react'
import { api } from '../services/api'

const defaultExpense = [
  'Makan & Minum','Transport','Kesehatan','Pendidikan','Hiburan','Pulsa/Data','Belanja Rumah'
]
const defaultIncome = ['Gaji','Usaha']

export default function Account(){
  const [wallets, setWallets] = useState([])
  const [cats, setCats] = useState([])
  const [wForm, setWForm] = useState({ name:'', type:'cash', opening:0 })
  const [saving, setSaving] = useState(false)
  const [seeding, setSeeding] = useState(false)

  async function load(){
    try {
      const [w, c] = await Promise.all([ api.get('/wallets'), api.get('/categories') ])
      setWallets(w.data); setCats(c.data)
    } catch (err) {
      console.error('Load error', err)
      alert('Gagal memuat data. Pastikan backend jalan di '+(import.meta.env.VITE_API_URL||'http://localhost:3001'))
    }
  }
  useEffect(()=>{ load() }, [])

  async function addWallet(e){
    e.preventDefault()
    try {
      setSaving(true)
      const payload = { ...wForm, opening: Number(wForm.opening || 0) }
      await api.post('/wallets', payload)
      setWForm({ name:'', type:'cash', opening:0 })
      await load()
      alert('✅ Dompet tersimpan')
    } catch (err) {
      console.error('Add wallet error', err)
      alert('❌ Gagal simpan dompet: ' + (err?.response?.data?.message || err.message))
    } finally {
      setSaving(false)
    }
  }

  async function seedCategories(){
    try {
      setSeeding(true)
      for (const n of defaultIncome)  await api.post('/categories', { name:n, kind:'income' })
      for (const n of defaultExpense) await api.post('/categories', { name:n, kind:'expense' })
      await load()
      alert('✅ Kategori default ditambahkan')
    } catch (err) {
      console.error('Seed categories error', err)
      alert('❌ Gagal seed kategori: ' + (err?.response?.data?.message || err.message))
    } finally {
      setSeeding(false)
    }
  }

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="card">
        <h2 className="text-lg font-semibold mb-3">Tambah Dompet/Rekening</h2>
        <form className="space-y-3" onSubmit={addWallet}>
          <div>
            <label className="label">Nama Dompet</label>
            <input className="input" placeholder="Cash / BCA / Dana" value={wForm.name}
                   onChange={e=>setWForm(f=>({...f, name:e.target.value}))} required />
          </div>
          <div>
            <label className="label">Tipe</label>
            <select className="select" value={wForm.type} onChange={e=>setWForm(f=>({...f, type:e.target.value}))}>
              <option value="cash">Cash</option>
              <option value="bank">Bank</option>
              <option value="ewallet">e-Wallet</option>
            </select>
          </div>
          <div>
            <label className="label">Saldo Awal</label>
            <input className="input" type="number" value={wForm.opening}
                   onChange={e=>setWForm(f=>({...f, opening:e.target.value}))} />
          </div>
          <button className="btn" type="submit" disabled={saving}>
            {saving ? 'Menyimpan...' : 'Simpan Dompet'}
          </button>
        </form>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold mb-3">Kategori</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-2">
          Klik tombol di bawah untuk menambahkan kategori standar (income & expense).
        </p>
        <button className="btn mb-3" onClick={seedCategories} disabled={seeding}>
          {seeding ? 'Memproses...' : '+ Seed Kategori Default'}
        </button>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <h3 className="font-semibold mb-2">Income</h3>
            <ul className="space-y-1">{cats.filter(c=>c.kind==='income').map(c=>(<li key={c.id}>• {c.name}</li>))}</ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Expense</h3>
            <ul className="space-y-1">{cats.filter(c=>c.kind==='expense').map(c=>(<li key={c.id}>• {c.name}</li>))}</ul>
          </div>
        </div>
      </div>

      <div className="card md:col-span-2">
        <h2 className="text-lg font-semibold mb-3">Daftar Dompet</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b border-slate-200 dark:border-slate-700">
                <th className="py-2">Nama</th>
                <th>Tipe</th>
                <th className="text-right">Saldo Awal</th>
              </tr>
            </thead>
            <tbody>
              {wallets.map(w => (
                <tr key={w.id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="py-2">{w.name}</td>
                  <td>{w.type}</td>
                  <td className="text-right">{Number(w.opening).toLocaleString()}</td>
                </tr>
              ))}
              {wallets.length === 0 && (
                <tr><td colSpan="3" className="py-6 text-center text-slate-500">Belum ada dompet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
