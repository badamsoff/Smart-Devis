'use client'

import Link from 'next/link'
import { Zap } from 'lucide-react'

export function LandingFooter() {
  return (
    <footer className="py-20 border-t border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
          <div className="col-span-1 md:col-span-2">
            <Link href="/" className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-sky-600 rounded-xl flex items-center justify-center shadow-lg shadow-sky-600/20">
                <Zap className="text-slate-950 fill-slate-950" size={18} />
              </div>
              <span className="text-2xl font-bold tracking-tight">SmartDevis</span>
            </Link>
            <p className="text-slate-500 font-medium max-w-sm leading-relaxed">
              L'assistant intelligent qui aide les freelances et PME d'Afrique à professionnaliser leur gestion commerciale.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-xs uppercase tracking-[0.2em] mb-8 text-slate-400">Produit</h4>
            <ul className="space-y-4">
              <li><Link href="/#features" className="text-slate-600 dark:text-slate-400 font-bold hover:text-sky-600 transition-colors">Fonctionnalités</Link></li>
              <li><Link href="/#pricing" className="text-slate-600 dark:text-slate-400 font-bold hover:text-sky-600 transition-colors">Tarifs</Link></li>
              <li><Link href="#" className="text-slate-600 dark:text-slate-400 font-bold hover:text-sky-600 transition-colors">Mises à jour</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-xs uppercase tracking-[0.2em] mb-8 text-slate-400">Légal</h4>
            <ul className="space-y-4">
              <li><Link href="/cgu" className="text-slate-600 dark:text-slate-400 font-bold hover:text-sky-600 transition-colors">CGU</Link></li>
              <li><Link href="/confidentialite" className="text-slate-600 dark:text-slate-400 font-bold hover:text-sky-600 transition-colors">Confidentialité</Link></li>
              <li><Link href="/securite" className="text-slate-600 dark:text-slate-400 font-bold hover:text-sky-600 transition-colors">Sécurité</Link></li>
            </ul>
          </div>
        </div>
        <div className="flex flex-col md:flex-row justify-between items-center gap-8 pt-10 border-t border-slate-100 dark:border-slate-900">
          <p className="text-slate-500 text-sm font-bold">© 2026 SmartDevis. Développé par <a href="https://badams.mainto-studio.com" target="_blank" rel="noopener noreferrer" className="text-slate-300 hover:text-sky-600 font-bold text-xs tracking-widest transition-colors">Mohamadou B.</a></p>
          <div className="flex gap-6">
            {['LinkedIn', 'Github', 'Facebook'].map(social => (
              <a key={social} href="https://linkedin.com/in/badamassi" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-sky-600 font-bold text-xs uppercase tracking-widest transition-colors">{social}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
