import React, { useEffect, useState } from 'react'
import { api } from '../services/api'
import { PieChart, Pie, Tooltip, ResponsiveContainer } from 'recharts'
import Fab from '../components/Fab'

export default function Dashboard() {
  const [summary, setSummary] = useState({ totalIncome: 0, totalExpense: 0, net: 0 })
  const [byCat, setByCat] = useState([])
  const user = JSON.parse(localStorage.getItem('app_user') || '{}')

  useEffect(() => {
    async function load() {
      const s = await api.get('/reports/summary')
      setSummary(s.data)
      const c = await api.get('/reports/by-category')
      setByCat(c.data.filter(d => d.type === 'expense' && d.category))
    }
    load()
  }, [])

  async function exportExcel(){
    const res = await api.get('/reports/export', { responseType: 'blob' })
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const a = document.createElement('a')
    a.href = url; a.download = 'keuangan-export.xlsx'; a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <>
      <section className="card-lg mb-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="text-slate-500 dark:text-slate-300 text-sm">Halo{user?.name ? `, ${user.name}` : ''} 👋</div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Ringkasan Keuangan</h2>
          </div>
          <button className="btn" onClick={exportExcel}>Export Excel</button>
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-4">
        <div className="card">
          <div className="text-sm text-slate-600 dark:text-slate-300">Pemasukan</div>
          <div className="text-3xl font-extrabold">Rp {Number(summary.totalIncome).toLocaleString()}</div>
        </div>
        <div className="card">
          <div className="text-sm text-slate-600 dark:text-slate-300">Pengeluaran</div>
          <div className="text-3xl font-extrabold">Rp {Number(summary.totalExpense).toLocaleString()}</div>
        </div>
        <div className="card">
          <div className="text-sm text-slate-600 dark:text-slate-300">Bersih</div>
          <div className="text-3xl font-extrabold">Rp {Number(summary.net).toLocaleString()}</div>
        </div>

        <div className="card md:col-span-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Pengeluaran per Kategori</h3>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie dataKey="total" data={byCat} nameKey="category" cx="50%" cy="50%" outerRadius={120} label />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <Fab />
    </>
  )
}
