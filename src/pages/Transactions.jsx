import React, { useEffect, useState } from 'react'
import { api } from '../services/api'
import { Link } from 'react-router-dom'

export default function Transactions() {
  const [txs, setTxs] = useState([])
  const [wallets, setWallets] = useState([])
  const [cats, setCats] = useState([])
  const [form, setForm] = useState({
    walletId: '', categoryId: '', type: 'expense', amount: '', txDate: new Date().toISOString().slice(0,10), notes: ''
  })

  async function load() {
    const [t, w, c] = await Promise.all([
      api.get('/transactions'),
      api.get('/wallets'),
      api.get('/categories')
    ])
    setTxs(t.data)
    setWallets(w.data)
    setCats(c.data)
    if (!form.walletId && w.data?.[0]?.id) setForm(f => ({...f, walletId: w.data[0].id}))
  }

  useEffect(() => { load() }, [])

  async function addTx(e) {
    e.preventDefault()
    const payload = { ...form, amount: Number(form.amount) }
    await api.post('/transactions', payload)
    setForm(f => ({...f, amount: '', notes: ''}))
    await load()
  }

  const filteredCats = cats.filter(c => (form.type === 'expense' ? c.kind === 'expense' : c.kind === 'income'))
  const noWallets = wallets.length === 0
  const noCats = filteredCats.length === 0

  return (
    <div className="grid md:grid-cols-3 gap-4">
      {/* FORM */}
      <div className="card md:col-span-1" id="new">
        <h2 className="text-lg font-semibold mb-3">Tambah Transaksi</h2>

        {(noWallets || (form.type!=='transfer' && noCats)) && (
          <div className="p-3 mb-3 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
            <div className="font-medium mb-1">Data belum lengkap</div>
            {noWallets && <div>- Tambahkan <Link className="underline" to="/account">Dompet</Link> terlebih dahulu.</div>}
            {(form.type!=='transfer' && noCats) && <div>- Tambahkan <Link className="underline" to="/account">Kategori</Link> (income/expense) terlebih dahulu.</div>}
          </div>
        )}

        <form className="space-y-3" onSubmit={addTx}>
          <div>
            <label className="label">Tipe</label>
            <select className="select" value={form.type}
              onChange={e=>setForm(f=>({...f, type:e.target.value, categoryId: ''}))}>
              <option value="expense">Pengeluaran</option>
              <option value="income">Pemasukan</option>
              <option value="transfer">Transfer</option>
            </select>
          </div>
          <div>
            <label className="label">Dompet</label>
            <select className="select" value={form.walletId}
              onChange={e=>setForm(f=>({...f, walletId:Number(e.target.value)}))}
              disabled={noWallets}>
              {wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>
          {form.type !== 'transfer' && (
            <div>
              <label className="label">Kategori</label>
              <select className="select" value={form.categoryId}
                onChange={e=>setForm(f=>({...f, categoryId:Number(e.target.value)}))}
                disabled={noCats}>
                <option value="">-- pilih --</option>
                {filteredCats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          )}
          {form.type === 'transfer' && (
            <div>
              <label className="label">Ke Dompet</label>
              <select className="select" value={form.relatedWalletId || ''}
                onChange={e=>setForm(f=>({...f, relatedWalletId:Number(e.target.value)}))}
                disabled={noWallets}>
                <option value="">-- pilih --</option>
                {wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Jumlah</label>
              <input className="input" type="number" value={form.amount}
                onChange={e=>setForm(f=>({...f, amount:e.target.value}))} required />
            </div>
            <div>
              <label className="label">Tanggal</label>
              <input className="input" type="date" value={form.txDate}
                onChange={e=>setForm(f=>({...f, txDate:e.target.value}))} required />
            </div>
          </div>
          <div>
            <label className="label">Catatan</label>
            <input className="input" value={form.notes}
              onChange={e=>setForm(f=>({...f, notes:e.target.value}))} />
          </div>
          <button className="btn w-full" type="submit" disabled={noWallets || (form.type!=='transfer' && noCats)}>
            Simpan
          </button>
        </form>
      </div>

      {/* LIST */}
      <div className="md:col-span-2 space-y-3">
        <h2 className="text-lg font-semibold">Daftar Transaksi</h2>

        {/* Mobile: cards */}
        <div className="md:hidden space-y-2">
          {txs.map(t => (
            <div key={t.id} className="card">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-sm text-slate-500">{new Date(t.txDate).toLocaleDateString()}</div>
                  <div className="font-semibold">{t.category?.name || t.type}</div>
                  <div className="text-xs text-slate-500">{t.wallet?.name}</div>
                  {t.notes && <div className="text-xs mt-1">{t.notes}</div>}
                </div>
                <div className={`font-extrabold ${t.type==='income' ? 'text-emerald-600' : t.type==='expense' ? 'text-rose-600' : ''}`}>
                  {t.type==='income' ? '+' : t.type==='expense' ? '-' : '±'} {Number(Math.abs(t.amount)).toLocaleString()}
                </div>
              </div>
            </div>
          ))}
          {txs.length === 0 && <div className="card text-center text-slate-500">Belum ada transaksi</div>}
        </div>

        {/* Desktop: table */}
        <div className="hidden md:block card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left border-b border-slate-200 dark:border-slate-700">
                  <th className="py-2">Tanggal</th>
                  <th>Dompet</th>
                  <th>Kategori</th>
                  <th>Tipe</th>
                  <th className="text-right">Jumlah</th>
                  <th>Catatan</th>
                </tr>
              </thead>
              <tbody>
                {txs.map(t => (
                  <tr key={t.id} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2">{new Date(t.txDate).toLocaleDateString()}</td>
                    <td>{t.wallet?.name}</td>
                    <td>{t.category?.name || '-'}</td>
                    <td>{t.type}</td>
                    <td className="text-right">{Number(t.amount).toLocaleString()}</td>
                    <td>{t.notes}</td>
                  </tr>
                ))}
                {txs.length === 0 && (
                  <tr><td colSpan="6" className="py-6 text-center text-slate-500">Belum ada transaksi</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
