'use client'

import Link from 'next/link'
import { Home, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-6 py-12">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="relative">
          <h1 className="text-9xl font-bold text-slate-200 dark:text-slate-900 select-none animate-pulse">404</h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 bg-sky-600/20 rounded-full blur-3xl" />
          </div>
        </div>
        
        <div className="space-y-4">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Page introuvable</h2>
          <p className="text-slate-500 font-medium">Oups ! La page que vous recherchez n'est pas disponible.</p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link 
              href="/dashboard"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 bg-sky-600 text-slate-950 font-bold rounded-2xl hover:bg-sky-500 transition-all shadow-xl shadow-sky-600/20 active:scale-95"
            >
            <Home size={18} />
            Tableau de bord
          </Link>
            <Link 
              href="/dashboard"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold rounded-2xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all active:scale-95 shadow-sm"
            >
              <ArrowLeft size={18} />
              Retour
            </Link>
        </div>
        
        <div className="pt-12 text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">
          SmartDevis &bull; Plateforme de Facturation
        </div>
      </div>
    </div>
  )
}
