import React, { useEffect, useState } from 'react'

export function ThemeToggle(){
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  useEffect(()=>{
    if (dark) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme','dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme','light')
    }
  }, [dark])
  return (
    <button className="px-3 py-2 rounded-lg bg-slate-200 dark:bg-slate-700" onClick={()=>setDark(d=>!d)}>
      {dark ? '🌙 Dark' : '☀️ Light'}
    </button>
  )
}
