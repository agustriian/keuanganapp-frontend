import React from 'react'
import { Link } from 'react-router-dom'

export default function Fab(){
  return (
    <Link to="/transactions#new"
      className="fixed md:hidden bottom-16 right-4 z-40 h-14 w-14 rounded-full shadow-lg
                 bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 flex items-center justify-center">
      <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor">
        <path d="M11 11V5h2v6h6v2h-6v6h-2v-6H5v-2z"/>
      </svg>
    </Link>
  )
}
