'use client'

import { cn } from '@/lib/utils'

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    paid: "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-500/10",
    accepted: "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-500/10",
    sent: "bg-sky-100 dark:bg-sky-500/20 text-sky-700 dark:text-sky-400 border-sky-500/10",
    draft: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-700/10",
    overdue: "bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400 border-red-500/10",
    cancelled: "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-500 border-slate-700/10",
  }

  const labels: Record<string, string> = {
    paid: "Payée",
    accepted: "Accepté",
    sent: "Envoyée",
    draft: "Brouillon",
    overdue: "En retard",
    cancelled: "Annulée",
  }

  return (
    <span className={cn(
      "px-2.5 py-1 rounded-md text-[8px] font-bold uppercase tracking-wider border",
      styles[status] || styles.draft
    )}>
      {labels[status] || status}
    </span>
  )
}
