'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { BarChart3, TrendingUp, TrendingDown, Users, FileText, Calendar, Filter, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { useProfile } from '@/components/ProfileProvider'
import { formatCurrency, cn } from '@/lib/utils'

export default function AnalyticsPage() {
  const { profile, activeCompanyId } = useProfile()
    const [stats, setStats] = useState<any>({
      total_revenue: 0,
      paid_count: 0,
      pending_revenue: 0,
      pending_count: 0,
      avg_invoice_value: 0,
      client_retention: 0,
      monthly_breakdown: new Array(12).fill(0),
      max_monthly: 1000,
      conversion_rate: 0,
      new_clients_this_month: 0,
      revenue_change: 0,
      pending_change: 0,
      avg_value_change: 0,
      best_month: 'N/A',
      best_month_increase: 0
    })
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => {
      const fetchAnalytics = async () => {
        if (!activeCompanyId) return
        
        const now = new Date()
        const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
        const firstDayOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)

        const { data: invoices } = await supabase
          .from('invoices')
          .select('total_amount, status, client_id, issue_date, created_at')
          .eq('user_id', activeCompanyId)

        // Quotes table might not exist or be merged into invoices. 
        // Based on the DB schema check earlier, 'quotes' was not mentioned, but 'type' column in 'invoices' was.
        // Let's use invoices with type='quote' if it exists.
        
        const { data: clients } = await supabase
          .from('clients')
          .select('id, created_at')
          .eq('user_id', activeCompanyId)

        if (invoices) {
          const paid = invoices.filter(i => i.status === 'paid' && i.type !== 'quote')
          const pending = invoices.filter(i => (i.status === 'sent' || i.status === 'draft') && i.type !== 'quote')
          const quotes = invoices.filter(i => i.type === 'quote')
          
          const totalRev = paid.reduce((sum, i) => sum + Number(i.total_amount || 0), 0)
          const pendingRev = pending.reduce((sum, i) => sum + Number(i.total_amount || 0), 0)
          
          const uniqueClients = new Set(invoices.map(i => i.client_id)).size
          
          // Monthly breakdown
          const monthlyRev = new Array(12).fill(0)
          invoices.forEach(inv => {
            const date = new Date(inv.issue_date)
            if (inv.status === 'paid' && inv.type !== 'quote') {
              monthlyRev[date.getMonth()] += Number(inv.total_amount || 0)
            }
          })

          const maxMonthly = Math.max(...monthlyRev)
          const bestMonthIdx = monthlyRev.indexOf(maxMonthly)
          const monthsNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre']
          const avgMonthly = monthlyRev.reduce((a, b) => a + b, 0) / (now.getMonth() + 1)
          const bestMonthIncrease = avgMonthly > 0 ? ((maxMonthly - avgMonthly) / avgMonthly) * 100 : 0

          // Changes (Current vs Previous Month)
          const currentMonthInvoices = invoices.filter(i => new Date(i.issue_date) >= firstDayOfMonth && i.type !== 'quote')
          const lastMonthInvoices = invoices.filter(i => {
            const d = new Date(i.issue_date)
            return d >= firstDayOfLastMonth && d < firstDayOfMonth && i.type !== 'quote'
          })

          const currentRev = currentMonthInvoices.filter(i => i.status === 'paid').reduce((sum, i) => sum + Number(i.total_amount || 0), 0)
          const lastMonthRev = lastMonthInvoices.filter(i => i.status === 'paid').reduce((sum, i) => sum + Number(i.total_amount || 0), 0)
          const revenueChange = lastMonthRev > 0 ? ((currentRev - lastMonthRev) / lastMonthRev) * 100 : 0

          const currentPending = currentMonthInvoices.filter(i => i.status !== 'paid').reduce((sum, i) => sum + Number(i.total_amount || 0), 0)
          const lastMonthPending = lastMonthInvoices.filter(i => i.status !== 'paid').reduce((sum, i) => sum + Number(i.total_amount || 0), 0)
          const pendingChange = lastMonthPending > 0 ? ((currentPending - lastMonthPending) / lastMonthPending) * 100 : 0

          const currentAvg = currentMonthInvoices.length > 0 ? currentMonthInvoices.reduce((sum, i) => sum + Number(i.total_amount || 0), 0) / currentMonthInvoices.length : 0
          const lastAvg = lastMonthInvoices.length > 0 ? lastMonthInvoices.reduce((sum, i) => sum + Number(i.total_amount || 0), 0) / lastMonthInvoices.length : 0
          const avgValueChange = lastAvg > 0 ? ((currentAvg - lastAvg) / lastAvg) * 100 : 0

          // Clients & Conversion
          const newClients = clients ? clients.filter(c => new Date(c.created_at) >= firstDayOfMonth).length : 0
          const realInvoices = invoices.filter(i => i.type === 'invoice' || !i.type)
          const conversionRate = (quotes.length + realInvoices.length) > 0 ? (realInvoices.length / (quotes.length + realInvoices.length)) * 100 : 0

          setStats({
            total_revenue: totalRev,
            paid_count: paid.length,
            pending_revenue: pendingRev,
            pending_count: pending.length,
            avg_invoice_value: realInvoices.length > 0 ? (totalRev + pendingRev) / realInvoices.length : 0,
            client_retention: uniqueClients > 0 ? (realInvoices.length / uniqueClients) : 0,
            monthly_breakdown: monthlyRev,
            max_monthly: maxMonthly,
            conversion_rate: conversionRate,
            new_clients_this_month: newClients,
            revenue_change: revenueChange,
            pending_change: pendingChange,
            avg_value_change: avgValueChange,
            best_month: monthsNames[bestMonthIdx],
            best_month_increase: bestMonthIncrease
          })
        }
        setLoading(false)
      }

      fetchAnalytics()
    }, [activeCompanyId, supabase])

    const formatValue = (amount: number) => {
      return formatCurrency(amount, profile?.currency || 'XOF')
    }


    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <div className="w-12 h-12 border-4 border-slate-200 dark:border-slate-800 border-t-sky-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Analyse des performances...</p>
        </div>
      )
    }

    return (
      <div className="space-y-12 pb-20">
        <header className="flex flex-col md:flex-row md:justify-between md:items-end gap-6">
          <div>
            <h1 className="text-4xl font-bold tracking-tight mb-2">Statistiques & Analyses</h1>
            <p className="text-slate-500 font-medium">Suivez la croissance de votre activité en temps réel.</p>
          </div>
          <div className="flex gap-4">
             <button className="inline-flex items-center gap-2 px-6 py-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-bold rounded-2xl hover:bg-slate-50 transition-all text-sm">
                <Calendar size={18} />
                Derniers 30 jours
             </button>
             <button className="inline-flex items-center gap-2 px-6 py-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-bold rounded-2xl hover:bg-slate-50 transition-all text-sm">
                <Filter size={18} />
                Filtrer
             </button>
          </div>
        </header>

        {/* Main Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <MetricCard 
            title="Revenu Total Encaissé" 
            value={formatValue(stats.total_revenue)} 
            change={`${stats.revenue_change >= 0 ? '+' : ''}${stats.revenue_change.toFixed(1)}%`} 
            isPositive={stats.revenue_change >= 0}
            icon={<TrendingUp size={24} />}
          />
          <MetricCard 
            title="Encaissement en attente" 
            value={formatValue(stats.pending_revenue)} 
            change={`${stats.pending_change >= 0 ? '+' : ''}${stats.pending_change.toFixed(1)}%`} 
            isPositive={stats.pending_change <= 0}
            icon={<Calendar size={24} />}
          />
          <MetricCard 
            title="Panier Moyen Facture" 
            value={formatValue(stats.avg_invoice_value)} 
            change={`${stats.avg_value_change >= 0 ? '+' : ''}${stats.avg_value_change.toFixed(1)}%`} 
            isPositive={stats.avg_value_change >= 0}
            icon={<BarChart3 size={24} />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Revenue Chart Placeholder */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 rounded-[2.5rem] shadow-sm space-y-8">
             <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold">Évolution du Chiffre d'Affaires</h3>
                <div className="flex items-center gap-2">
                   <div className="w-3 h-3 rounded-full bg-sky-600" />
                   <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Encaissé</span>
                </div>
             </div>
               <div className="h-64 flex items-end gap-3 justify-between">
                  {stats.monthly_breakdown.map((val: number, i: number) => {
                    const h = stats.max_monthly > 0 ? (val / stats.max_monthly) * 100 : 0
                    return (
                    <div key={i} className="flex-1 space-y-2 group flex flex-col items-center">
                       <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-t-lg relative h-full flex items-end overflow-hidden">
                          <div 
                            className="w-full bg-sky-600 group-hover:bg-sky-500 transition-all duration-500" 
                            style={{ height: `${Math.max(h, 2)}%` }}
                          />
                       </div>
                       <span className="text-[10px] font-bold text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity uppercase tracking-tight">
                         {['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'][i]}
                       </span>
                    </div>
                  )})}
               </div>

             <p className="text-slate-500 text-sm font-medium leading-relaxed">
                Votre meilleur mois a été <span className="text-slate-900 dark:text-white font-bold uppercase">{stats.best_month}</span> avec une augmentation de <span className="text-emerald-500 font-bold">{stats.best_month_increase.toFixed(0)}%</span> par rapport à la moyenne annuelle.
             </p>
          </div>

          {/* Breakdown Stats */}
          <div className="space-y-8">
             <div className="bg-slate-950 dark:bg-slate-900 border border-slate-800 p-10 rounded-[2.5rem] text-white shadow-xl flex flex-col justify-between aspect-square lg:aspect-auto">
                <div>
                   <h3 className="text-xl font-bold mb-6">Répartition par statut</h3>
                   <div className="space-y-6">
                      <StatusProgress label="Payées" value={stats.paid_count} total={stats.paid_count + stats.pending_count} color="bg-emerald-500" />
                      <StatusProgress label="En attente" value={stats.pending_count} total={stats.paid_count + stats.pending_count} color="bg-sky-500" />
                      <StatusProgress label="En retard" value={0} total={stats.paid_count + stats.pending_count} color="bg-red-500" />
                   </div>
                </div>
                <div className="pt-8 border-t border-slate-800 mt-8">
                   <p className="text-slate-400 text-sm font-medium">Taux de conversion devis-facture : <span className="text-white font-bold">{stats.conversion_rate.toFixed(0)}%</span></p>
                </div>
             </div>

             <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-10 rounded-[2.5rem] shadow-sm">
                <h3 className="text-xl font-bold mb-6">Performance Clients</h3>
                <div className="space-y-6">
                   <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                         <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400"><Users size={20} /></div>
                         <p className="font-bold">Nouveaux clients</p>
                      </div>
                      <span className="font-bold text-emerald-500">+{stats.new_clients_this_month} ce mois</span>
                   </div>
                   <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                         <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400"><FileText size={20} /></div>
                         <p className="font-bold">Factures par client</p>
                      </div>
                      <span className="font-bold text-sky-600">{stats.client_retention.toFixed(1)} avg</span>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </div>
    )
  }

function MetricCard({ title, value, change, isPositive, icon }: { title: string, value: string, change: string, isPositive: boolean, icon: React.ReactNode }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-[2rem] shadow-sm">
      <div className="flex justify-between items-start mb-6">
         <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-sky-600">
            {icon}
         </div>
         <div className={cn(
           "flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider",
           isPositive ? "bg-emerald-500/10 text-emerald-600" : "bg-red-500/10 text-red-600"
         )}>
           {isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
           {change}
         </div>
      </div>
      <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mb-1">{title}</p>
      <h3 className="text-3xl font-bold tracking-tight">{value}</h3>
    </div>
  )
}

function StatusProgress({ label, value, total, color }: { label: string, value: number, total: number, color: string }) {
  const percentage = total > 0 ? (value / total) * 100 : 0
  return (
    <div className="space-y-2">
       <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-slate-400">
          <span>{label}</span>
          <span className="text-white">{value} ({Math.round(percentage)}%)</span>
       </div>
       <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div className={cn("h-full transition-all duration-1000", color)} style={{ width: `${percentage}%` }} />
       </div>
    </div>
  )
}
