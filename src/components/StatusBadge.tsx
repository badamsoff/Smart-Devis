'use client'

import { cn } from '@/lib/utils'

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    paid: "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-500/10 shadow-sm shadow-emerald-500/5",
    accepted: "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-500/10 shadow-sm shadow-emerald-500/5",
    sent: "bg-sky-100 dark:bg-sky-500/20 text-sky-700 dark:text-sky-400 border-sky-500/10 shadow-sm shadow-sky-500/5",
    partially_paid: "bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-500/10 shadow-sm shadow-amber-500/5",
    deposit: "bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 border-indigo-500/10 shadow-sm shadow-indigo-500/5",
    draft: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-700/10",
    overdue: "bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400 border-red-500/10 shadow-sm shadow-red-500/5",
    cancelled: "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-500 border-slate-700/10",
  }

  const labels: Record<string, string> = {
    paid: "Payée",
    accepted: "Accepté",
    sent: "Envoyée",
    partially_paid: "Partiel",
    deposit: "Acompte",
    draft: "Brouillon",
    overdue: "En retard",
    cancelled: "Annulée",
  }

  return (
    <span className={cn(
      "px-2.5 py-1 rounded-lg text-[8px] font-black uppercase tracking-[0.15em] border inline-flex items-center",
      styles[status] || styles.draft
    )}>
      {labels[status] || status}
    </span>
  )
}
