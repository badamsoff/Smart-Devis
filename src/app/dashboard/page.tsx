'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { 
  PlusCircle, 
  FileText, 
  ArrowRight, 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  Wand2, 
  Layout,
  DollarSign,
  Activity,
  Zap,
  Target,
  ArrowUpRight,
  Briefcase,
  Users,
  BarChart3
} from 'lucide-react'
import { useProfile } from '@/components/ProfileProvider'
import { motion } from 'framer-motion'
import { formatCurrency, getCurrencySymbol, cn } from '@/lib/utils'
import { StatusBadge } from '@/components/StatusBadge'

import { useToast } from '@/components/ui/Toast'

export default function DashboardPage() {
    const { profile, activeCompanyId } = useProfile()
    const { toast } = useToast()
    const [stats, setStats] = useState<any>({
      total_invoiced: 0,
      total_paid: 0,
      total_pending: 0,
      total_overdue: 0,
      forecasted_revenue: 0,
      active_opportunities: 0,
      pending_tasks: 0,
      growth: 0
    })
    const [recentInvoices, setRecentInvoices] = useState<any[]>([])
    const [recentActivities, setRecentActivities] = useState<any[]>([])
    const [overdueInvoices, setOverdueInvoices] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [quickPrompt, setQuickPrompt] = useState('')
    const supabase = createClient()

    useEffect(() => {
      const fetchData = async () => {
        if (!activeCompanyId) return
        
        try {
            const now = new Date()
            const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
            const firstDayOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)

            // Fetch Invoices (including quotes)
            const { data: invoices } = await supabase
              .from('invoices')
              .select('*, clients(name)')
              .eq('user_id', activeCompanyId)

              // Fetch Tasks
              const { count: tasksCount } = await supabase
                .from('tasks')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', activeCompanyId)
                .eq('status', 'pending')

              // Fetch Activities
              const { data: activities } = await supabase
                .from('activity_logs')
                .select('*')
                .eq('profile_id', activeCompanyId)
                .order('created_at', { ascending: false })
                .limit(5)

              if (activities) setRecentActivities(activities)

              if (invoices) {
              const quotes = invoices.filter(i => i.type === 'quote')
              const invoiceOnly = invoices.filter(i => i.type === 'invoice')

              const invoiceStats = invoiceOnly.reduce((acc, inv) => {
                const amount = Number(inv.total_amount || 0)
                acc.total_invoiced += amount
                if (inv.status === 'paid') acc.total_paid += amount
                if (inv.status === 'sent' || inv.status === 'draft') acc.total_pending += amount
                if (inv.status !== 'paid' && inv.due_date && new Date(inv.due_date) < now) {
                  acc.total_overdue += amount
                }
                return acc
              }, { total_invoiced: 0, total_paid: 0, total_pending: 0, total_overdue: 0 })

              const overdue = invoiceOnly
                .filter(i => i.status !== 'paid' && i.due_date && new Date(i.due_date) < now)
                .slice(0, 3)

              // Growth
              const currentMonthTotal = invoiceOnly
                .filter(i => new Date(i.issue_date) >= firstDayOfMonth)
                .reduce((sum, i) => sum + Number(i.total_amount || 0), 0)
              const lastMonthTotal = invoiceOnly
                .filter(i => {
                  const d = new Date(i.issue_date)
                  return d >= firstDayOfLastMonth && d < firstDayOfMonth
                })
                .reduce((sum, i) => sum + Number(i.total_amount || 0), 0)
              const growth = lastMonthTotal > 0 ? ((currentMonthTotal - lastMonthTotal) / lastMonthTotal) * 100 : 0

              // Forecast from quotes
              const forecasted = quotes.reduce((acc, q) => {
                const value = q.deal_value || q.total_amount || 0
                const prob = (q.probability || 0) / 100
                return acc + (value * prob)
              }, 0)

              setStats({
                ...invoiceStats,
                forecasted_revenue: forecasted,
                active_opportunities: quotes.filter(q => !['won', 'lost'].includes(q.status)).length,
                pending_tasks: tasksCount || 0,
                growth
              })
              setRecentInvoices(invoices.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).slice(0, 5))
              setOverdueInvoices(overdue)
            }
        } catch (error) {
          console.error('Dashboard error:', error)
        } finally {
          setLoading(false)
        }
      }

      fetchData()
    }, [activeCompanyId])

    const formatValue = (amount: number) => {
      return formatCurrency(amount, profile?.currency || 'XOF')
    }

    const handleAIReminder = async (inv: any) => {
      if (!activeCompanyId) return
      
      toast(`Génération de la relance IA pour ${inv.clients?.name}...`, 'info')
      
      try {
        // Simulate AI generating a follow-up email
        setTimeout(async () => {
          const totalAmount = Number(inv.total_amount || 0);
          const formattedAmount = formatValue(totalAmount);
          
          await supabase.from('notifications').insert([{
            user_id: activeCompanyId,
            title: 'Relance IA Prête ✨',
            message: `Argumentaire de relance généré pour ${inv.clients?.name} (${formattedAmount}).`,
            type: 'ai'
          }])
          toast(`Relance IA prête pour ${inv.clients?.name}! Consultez vos notifications.`, 'success')
        }, 2000)
      } catch (error) {
        toast('Erreur lors de la génération de la relance.', 'error')
      }
    }

    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center py-64 gap-6">
          <div className="w-16 h-16 border-4 border-slate-200 border-t-sky-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Intelligence d'affaires en cours...</p>
        </div>
      )
    }

    return (
      <div className="space-y-12 pb-24">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
           <div>
              <h1 className="text-4xl font-black tracking-tight mb-2">Bonjour, {profile?.full_name || 'Expert'} 👋</h1>
              <p className="text-slate-500 font-medium italic">Voici l'état de votre empire commercial.</p>
           </div>
           <div className="flex items-center gap-4">
              <Link 
                href="/dashboard/invoices/new?type=quote" 
                className="px-6 py-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-slate-50 transition-all shadow-sm flex items-center gap-2"
              >
                <PlusCircle size={18} className="text-slate-400" />
                Devis
              </Link>
              <Link 
                href="/dashboard/invoices/new?type=invoice" 
                className="px-6 py-4 bg-sky-600 text-slate-950 font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-sky-500 transition-all shadow-xl shadow-sky-600/20 flex items-center gap-2"
              >
                <FileText size={18} />
                Facture
              </Link>
           </div>
        </header>

        {/* AI Generator Hero */}
        <div className="bg-slate-900 rounded-[2rem] p-10 border border-slate-800 shadow-2xl relative overflow-hidden group">
           <div className="relative z-8 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
              <div className="space-y-6">
               
                 <h2 className="text-3xl font-black text-white leading-tight">
                    Besoin d'un document <br />en <span className="text-sky-500 underline decoration-sky-500/30">quelques secondes ?</span>
                 </h2>
                 <p className="text-slate-400 font-medium text-sm leading-relaxed max-w-sm">
                    Décrivez simplement le projet et l'IA s'occupe de générer la structure, les tarifs et les arguments de vente.
                 </p>
              </div>
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-2 rounded-[2rem] flex flex-col md:flex-row gap-2">
                   <input 
                     className="flex-1 bg-transparent text-white outline-none px-6 py-4 text-sm font-medium placeholder:text-slate-500"
                       placeholder={`Ex: Site e-commerce pour un fleuriste, 1500 ${getCurrencySymbol(profile?.currency)}...`}
                     value={quickPrompt}
                     onChange={(e) => setQuickPrompt(e.target.value)}
                   />

                 <Link 
                   href={`/dashboard/invoices/new?type=quote&prompt=${encodeURIComponent(quickPrompt)}`}
                   className={cn(
                     "px-8 py-4 bg-sky-600 text-slate-950 font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-sky-500 transition-all shadow-lg shadow-sky-600/20 active:scale-95 flex items-center justify-center gap-2 whitespace-nowrap",
                     !quickPrompt && "opacity-30 pointer-events-none"
                   )}
                 >
                   Générer par IA
                 </Link>
              </div>
           </div>
           {/* Decor */}
           <div className="absolute top-0 right-0 w-96 h-96 bg-sky-600/10 rounded-full blur-[120px] -mr-48 -mt-48 group-hover:bg-sky-600/20 transition-all duration-700" />
           <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-[120px] -ml-48 -mb-48 group-hover:bg-indigo-600/20 transition-all duration-700" />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
           <KpiCard 
             icon={<TrendingUp className="text-sky-600" />}
             label="Total Facturé"
             value={formatValue(stats.total_invoiced)}
             trend={`${stats.growth >= 0 ? '+' : ''}${Math.round(stats.growth)}%`}
             positive={stats.growth >= 0}
           />
           <KpiCard 
             icon={<Target className="text-emerald-500" />}
             label="Pipeline Pondéré"
             value={formatValue(stats.forecasted_revenue)}
             trend="IA Forecast"
             positive={true}
           />
           <KpiCard 
             icon={<Clock className="text-amber-500" />}
             label="En Attente"
             value={formatValue(stats.total_pending)}
             trend="Flux de trésorerie"
             positive={false}
           />
           <KpiCard 
             icon={<AlertCircle className="text-red-500" />}
             label="Retards"
             value={formatValue(stats.total_overdue)}
             trend="Action requise"
             positive={stats.total_overdue === 0}
           />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           {/* Main Activity Feed */}
           <div className="lg:col-span-2 space-y-6">
              <header className="flex items-center justify-between px-2">
                 <h3 className="text-xl font-black tracking-tight">Activité Récente</h3>
                 <Link href="/dashboard/invoices" className="text-[10px] font-black uppercase tracking-widest text-sky-600 hover:underline">Voir tout</Link>
              </header>
              <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[3rem] shadow-sm overflow-hidden">
                 {recentInvoices.length > 0 ? (
                    <div className="divide-y divide-slate-50 dark:divide-slate-800">
                       {recentInvoices.map((inv) => (
                           <Link key={inv.id} href={`/dashboard/invoices/${inv.id}`} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all group">
                              <div className="flex items-center gap-3">
                                 <div className="w-10 h-10 bg-slate-50 dark:bg-slate-950 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-white dark:group-hover:bg-slate-900 transition-all shadow-sm border border-transparent group-hover:border-slate-200 dark:group-hover:border-slate-800">
                                    <FileText size={18} />
                                 </div>
                                 <div>
                                    <p className="font-black text-xs uppercase tracking-tight">#{inv.number}</p>
                                    <p className="text-[10px] text-slate-500 font-medium">{inv.clients?.name || 'Client'}</p>
                                 </div>
                              </div>
                              <div className="text-right space-y-1">
                                 <p className="font-black text-sm">{formatValue(inv.total_amount)}</p>
                                 <StatusBadge status={inv.status} />
                              </div>
                           </Link>
                       ))}
                    </div>
                 ) : (
                    <div className="py-20 text-center space-y-4">
                       <FileText size={48} className="mx-auto text-slate-200" />
                       <p className="text-slate-500 font-bold">Aucun document récent.</p>
                    </div>
                 )}
              </div>
           </div>

           {/* Sidebar Actions / Alerts */}
           <div className="space-y-8">
              {/* Reminders / Overdue Section */}
              <section className="bg-red-50 dark:bg-red-950/20 rounded-[2.5rem] p-8 border border-red-100 dark:border-red-900/50 space-y-6">
                 <h3 className="font-black text-lg text-red-900 dark:text-red-400 flex items-center gap-2">
                    <AlertCircle size={20} /> Relances à faire
                 </h3>
                 <div className="space-y-4">
                    {overdueInvoices.length > 0 ? overdueInvoices.map(inv => (
                       <div key={inv.id} className="p-4 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-red-100 dark:border-red-900/30 space-y-3">
                          <div className="flex justify-between items-start">
                             <p className="font-bold text-xs">#{inv.number} - {inv.clients?.name}</p>
                             <span className="text-[10px] font-black text-red-500">{formatValue(inv.total_amount)}</span>
                          </div>
                            <button 
                              className="w-full py-2 bg-red-500 text-white text-[9px] font-black uppercase tracking-widest rounded-xl hover:bg-red-600 transition-all flex items-center justify-center gap-2"
                              onClick={() => handleAIReminder(inv)}
                            >
                               <Zap size={12} /> Envoyer Relance IA
                            </button>
                       </div>
                    )) : (
                       <p className="text-xs text-red-600/60 font-medium italic">Félicitations ! Aucun retard de paiement critique.</p>
                    )}
                 </div>
              </section>

              {/* Quick Shortcuts */}
              <section className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
                 <h3 className="font-black text-lg tracking-tight">Raccourcis Stratégiques</h3>
                 <div className="grid grid-cols-2 gap-4">
                    <Shortcut href="/dashboard/pipeline" icon={<Layout size={20} />} label="Pipeline" />
                    <Shortcut href="/dashboard/expenses" icon={<Activity size={20} />} label="Dépenses" />
                    <Shortcut href="/dashboard/analytics" icon={<BarChart3 className="text-sky-600" size={20} />} label="Analyses" />
                    <Shortcut href="/dashboard/clients" icon={<Users size={20} />} label="CRM" />
                  </div>
               </section>

               {/* Activity Log */}
               <section className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-8 border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
                  <h3 className="font-black text-lg tracking-tight flex items-center gap-2">
                     <Activity size={20} className="text-sky-600" /> Fil d'activité
                  </h3>
                  <div className="space-y-6">
                     {recentActivities.length > 0 ? recentActivities.map(log => (
                        <div key={log.id} className="relative pl-6 border-l border-slate-100 dark:border-slate-800 space-y-1">
                           <div className="absolute left-[-5px] top-1.5 w-2.5 h-2.5 rounded-full bg-sky-500 shadow-[0_0_10px_rgba(14,165,233,0.5)]" />
                           <p className="text-xs font-bold capitalize">
                              {log.action === 'create' ? 'Création' : log.action === 'update' ? 'Modification' : log.action} {log.entity_type}
                           </p>
                           <p className="text-[10px] text-slate-500">{log.details?.number || log.details?.name || 'Document'}</p>
                           <p className="text-[8px] text-slate-400 uppercase font-black tracking-widest">{new Date(log.created_at).toLocaleString('fr-FR')}</p>
                        </div>
                     )) : (
                        <p className="text-xs text-slate-400 italic">Aucune activité récente.</p>
                     )}
                  </div>
               </section>
            </div>
        </div>
      </div>
    )
}

  function KpiCard({ icon, label, value, trend, positive }: any) {
     return (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-3 group hover:border-sky-600 transition-all">
           <div className="flex items-center justify-between">
              <div className="w-10 h-10 bg-slate-50 dark:bg-slate-800/50 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                 {icon}
              </div>
            {trend && (
               <div className={cn(
                  "px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-tighter flex items-center gap-1",
                  positive ? "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30" : "text-amber-600 bg-amber-50 dark:bg-amber-950/30"
               )}>
                  {positive ? <ArrowUpRight size={10} /> : <Zap size={10} />}
                  {trend}
               </div>
            )}
         </div>
         <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{label}</p>
            <h4 className="text-2xl font-black tracking-tight">{value}</h4>
         </div>
      </div>
   )
}

function Shortcut({ href, icon, label }: any) {
   return (
      <Link href={href} className="flex flex-col items-center justify-center gap-3 p-5 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800/50 hover:border-sky-600 hover:shadow-xl hover:shadow-sky-600/5 transition-all group">
         <div className="text-slate-400 group-hover:text-sky-600 transition-colors">
            {icon}
         </div>
         <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
      </Link>
   )
}
