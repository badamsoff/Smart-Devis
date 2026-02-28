'use client'

import Link from 'next/link'
import { Zap } from 'lucide-react'
import { ThemeSwitcher } from '@/components/ThemeSwitcher'

export function LandingHeader() {
  return (
    <nav className="fixed top-0 w-full z-50 bg-white/70 dark:bg-slate-950/70 backdrop-blur-xl border-b border-slate-200/50 dark:border-slate-800/50">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-sky-600 rounded-xl flex items-center justify-center shadow-lg shadow-sky-600/20">
            <Zap className="text-slate-950 fill-slate-950" size={18} />
          </div>
            <span className="text-2xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-slate-950 to-slate-600 dark:from-white dark:to-slate-400">
              SmartDevis
            </span>

        </Link>
        <div className="flex items-center gap-4 md:gap-10">
          <Link href="/#features" className="hidden md:block text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-sky-600 transition-colors">Fonctionnalités</Link>
          <Link href="/#pricing" className="hidden md:block text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-sky-600 transition-colors">Tarifs</Link>
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 hidden md:block" />
          <Link href="/auth/login" className="hidden md:block text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-sky-600 transition-colors">Connexion</Link>
          <ThemeSwitcher />
          <Link 
            href="/auth/register" 
            className="px-6 py-2.5 bg-sky-600 text-slate-950 text-sm font-bold rounded-xl hover:bg-sky-500 transition-all active:scale-95 shadow-lg shadow-sky-600/20"
          >
            Essai gratuit
          </Link>
        </div>
      </div>
    </nav>
  )
}
