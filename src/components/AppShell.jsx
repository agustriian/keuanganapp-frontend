import React from 'react'
import { NavLink } from 'react-router-dom'
import { ThemeToggle } from './ThemeToggle'

const TabIcon = ({ name, active }) => {
  const cls = active ? 'opacity-100' : 'opacity-60'
  // ikon sederhana (inline SVG)
  const icons = {
    home: <path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
    tx:   <path d="M4 7h16M4 12h10M4 17h16" strokeWidth="2" fill="none" stroke="currentColor"/>,
    cat:  <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />,
    budget:<path d="M4 20h16M6 16V8m6 8V6m6 14V12" stroke="currentColor" strokeWidth="2" fill="none"/>,
    bill: <path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM8 8h8M8 12h8M8 16h6" stroke="currentColor" strokeWidth="2" fill="none"/>,
    acc:  <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm0 2c-4.4 0-8 2-8 4v2h16v-2c0-2-3.6-4-8-4Z"/>,
  }
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" className={cls} fill="currentColor">
      {icons[name] || icons.home}
    </svg>
  )
}

export default function AppShell({ children, user }) {
  const nav = [
    { to:'/',          label:'Dashboard', icon:'home' },
    { to:'/transactions', label:'Transaksi', icon:'tx' },
    { to:'/categories',   label:'Kategori',  icon:'cat' },
    { to:'/budget',       label:'Budget',    icon:'budget' },
    { to:'/bills',        label:'Tagihan',   icon:'bill' },
    { to:'/account',      label:'Akun',      icon:'acc' },
  ]

  return (
    <div className="min-h-screen hero">
      {/* HEADER */}
      <header className="sticky top-0 z-40 backdrop-blur border-b border-slate-200/60 dark:border-slate-700/50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 flex items-center justify-center font-extrabold">K</div>
            <div className="font-extrabold tracking-tight text-xl">Keuangan</div>
          </div>
          <nav className="hidden md:flex items-center gap-1 ml-6">
            {nav.map(n => (
              <NavLink key={n.to} to={n.to}
                className={({isActive}) =>
                  `px-3 py-2 rounded-xl text-sm ${isActive ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900' : 'hover:bg-slate-200 dark:hover:bg-slate-700'}`
                }>
                {n.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            {user && (
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-700/70">
                <div className="text-sm">Hi, <b>{user.name || user.email}</b></div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* CONTENT */}
      <main className="max-w-6xl mx-auto p-4 pb-24 md:pb-10">
        {children}
      </main>

      {/* MOBILE TABS */}
      <nav className="md:hidden sticky-bottom-nav">
        <div className="mx-auto max-w-2xl px-4 py-2 grid grid-cols-5 gap-2">
          {nav.slice(0,5).map(n => (
            <NavLink key={n.to} to={n.to} className={({isActive}) =>
              `flex flex-col items-center justify-center py-1.5 rounded-xl ${isActive ? 'text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-300'}`
            }>
              {({isActive}) => (<>
                <TabIcon name={n.icon} active={isActive} />
                <span className="text-[11px] leading-none mt-1">{n.label}</span>
              </>)}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
