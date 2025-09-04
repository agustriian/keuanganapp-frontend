import React, { useEffect, useState } from 'react'
import { api } from '../services/api'

export default function Bills(){
  const [wallets, setWallets] = useState([])
  const [bills, setBills] = useState([])
  const [form, setForm] = useState({ name:'', amount:'', walletId:'', nextDue:new Date().toISOString().slice(0,10), freq:'monthly', autoCreate:false, notes:'' })

  async function load(){
    const [w, b] = await Promise.all([ api.get('/wallets'), api.get('/recurring-bills') ])
    setWallets(w.data); setBills(b.data)
    if (!form.walletId && w.data?.[0]?.id) setForm(f=>({...f, walletId:w.data[0].id}))
  }
  useEffect(()=>{ load() }, [])

  async function add(e){
    e.preventDefault()
    await api.post('/recurring-bills', { ...form, amount: Number(form.amount) })
    setForm(f=>({...f, name:'', amount:'', notes:'' }))
    await load()
  }

  async function pay(id){
    await api.post(`/recurring-bills/${id}/pay`)
    await load()
    alert('✅ Tagihan dibayar & jatuh tempo digeser')
  }

  return (
    <div className="grid md:grid-cols-3 gap-4">
      <div className="card">
        <h2 className="text-lg font-semibold mb-3">Tambah Tagihan</h2>
        <form className="space-y-3" onSubmit={add}>
          <div>
            <label className="label">Nama</label>
            <input className="input" value={form.name} onChange={e=>setForm(f=>({...f, name:e.target.value}))} required />
          </div>
          <div>
            <label className="label">Jumlah</label>
            <input className="input" type="number" value={form.amount} onChange={e=>setForm(f=>({...f, amount:e.target.value}))} required />
          </div>
          <div>
            <label className="label">Dompet</label>
            <select className="select" value={form.walletId} onChange={e=>setForm(f=>({...f, walletId:Number(e.target.value)}))}>
              {wallets.map(w=>(<option key={w.id} value={w.id}>{w.name}</option>))}
            </select>
          </div>
          <div>
            <label className="label">Jatuh Tempo Berikutnya</label>
            <input className="input" type="date" value={form.nextDue} onChange={e=>setForm(f=>({...f, nextDue:e.target.value}))} />
          </div>
          <div>
            <label className="label">Frekuensi</label>
            <select className="select" value={form.freq} onChange={e=>setForm(f=>({...f, freq:e.target.value}))}>
              <option value="weekly">Mingguan</option>
              <option value="monthly">Bulanan</option>
              <option value="quarterly">Kuartalan</option>
              <option value="yearly">Tahunan</option>
            </select>
          </div>
          <div>
            <label className="label">Catatan</label>
            <input className="input" value={form.notes} onChange={e=>setForm(f=>({...f, notes:e.target.value}))} />
          </div>
          <button className="btn" type="submit">Simpan</button>
        </form>
      </div>

      <div className="card md:col-span-2">
        <h2 className="text-lg font-semibold mb-3">Daftar Tagihan</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b border-slate-200 dark:border-slate-700">
                <th className="py-2">Nama</th>
                <th>Jatuh Tempo</th>
                <th>Jumlah</th>
                <th>Dompet</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {bills.map(b => (
                <tr key={b.id} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="py-2">{b.name}</td>
                  <td>{new Date(b.nextDue).toLocaleDateString()}</td>
                  <td>{Number(b.amount).toLocaleString()}</td>
                  <td>{b.wallet?.name}</td>
                  <td><button className="btn" onClick={()=>pay(b.id)}>Bayar</button></td>
                </tr>
              ))}
              {bills.length===0 && (<tr><td colSpan="5" className="py-6 text-center text-slate-500">Belum ada tagihan</td></tr>)}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
