'use client'

import { useEffect, useState, useMemo } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { PlusCircle, FileText, ArrowRight, TrendingUp, Clock, CheckCircle2, AlertCircle, Sparkles, Wand2 } from 'lucide-react'
import { useProfile } from '@/components/ProfileProvider'

import { formatCurrency, cn } from '@/lib/utils'
import { StatusBadge } from '@/components/StatusBadge'

export default function DashboardPage() {
    const { profile, activeCompanyId } = useProfile()
      const [stats, setStats] = useState<any>({
        total_invoiced: 0,
        total_paid: 0,
        total_pending: 0,
        total_overdue: 0,
        count: 0,
        paid_percentage: 0,
        growth: 0
      })
      const [recentInvoices, setRecentInvoices] = useState<any[]>([])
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

              // Fetch stats
              const { data: invoices } = await supabase
                .from('invoices')
                .select('total_amount, status, due_date, issue_date')
                .eq('user_id', activeCompanyId)

              if (invoices) {
                const newStats = invoices.reduce((acc, inv) => {
                  acc.total_invoiced += Number(inv.total_amount || 0)
                  acc.count += 1
                  if (inv.status === 'paid') acc.total_paid += Number(inv.total_amount || 0)
                  if (inv.status === 'sent' || inv.status === 'draft') acc.total_pending += Number(inv.total_amount || 0)
                  if (inv.status !== 'paid' && inv.due_date && new Date(inv.due_date) < new Date()) {
                    acc.total_overdue += Number(inv.total_amount || 0)
                  }
                  return acc
                }, { total_invoiced: 0, total_paid: 0, total_pending: 0, total_overdue: 0, count: 0 })
                
                const paid_percentage = newStats.total_invoiced > 0 ? (newStats.total_paid / newStats.total_invoiced) * 100 : 0
                
                // Calculate growth
                const currentMonthTotal = invoices
                  .filter(i => new Date(i.issue_date) >= firstDayOfMonth)
                  .reduce((sum, i) => sum + Number(i.total_amount || 0), 0)
                const lastMonthTotal = invoices
                  .filter(i => {
                    const d = new Date(i.issue_date)
                    return d >= firstDayOfLastMonth && d < firstDayOfMonth
                  })
                  .reduce((sum, i) => sum + Number(i.total_amount || 0), 0)
                
                const growth = lastMonthTotal > 0 ? ((currentMonthTotal - lastMonthTotal) / lastMonthTotal) * 100 : 0

                setStats({ ...newStats, paid_percentage, growth })
              }

              // Fetch recent invoices
              const { data: recent } = await supabase
                .from('invoices')
                .select('*, clients(name)')
                .eq('user_id', activeCompanyId)
                .order('created_at', { ascending: false })
                .limit(5)
              
              if (recent) setRecentInvoices(recent)
          } catch (error) {
            console.error('Dashboard fetching error:', error)
          } finally {
            setLoading(false)
          }
        }

        fetchData()
      }, [activeCompanyId])

    const formatValue = (amount: number) => {
      return formatCurrency(amount, profile?.currency || 'XOF')
    }

    // Early return UI should NOT define new hooks below it
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center py-32 gap-6">
          <div className="w-16 h-16 border-[6px] border-slate-200 dark:border-slate-800 border-t-sky-600 rounded-full animate-spin"></div>
          <div className="flex flex-col items-center gap-1">
            <p className="text-slate-900 dark:text-white font-bold uppercase tracking-widest text-sm">Chargement</p>
            <p className="text-slate-500 font-medium text-xs tracking-wider">Préparation de vos données financières...</p>
          </div>
        </div>
      )
    }

      return (
        <div className="space-y-6 pb-8">
          <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 text-[8px] font-bold uppercase tracking-[0.2em] border border-sky-100 dark:border-sky-500/20 mb-3">
                <Sparkles size={8} />
                Vue d'ensemble
              </div>
              <h1 className="text-3xl font-bold tracking-tight mb-1">Bonjour, {profile?.company_name || 'utilisateur'}</h1>
              <p className="text-slate-500 font-medium text-sm">Prêt à transformer votre expertise en revenus ?</p>
            </div>
            
            <div className="flex items-center gap-3">
               <Link 
                 href="/dashboard/invoices/new?type=quote" 
                 className="h-12 px-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-bold text-[10px] uppercase tracking-widest rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex items-center gap-2 shadow-sm"
               >
                 <PlusCircle size={16} className="text-slate-400" />
                 Devis
               </Link>
               <Link 
                 href="/dashboard/invoices/new?type=invoice" 
                 className="h-12 px-6 bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-[10px] uppercase tracking-widest rounded-2xl hover:scale-[1.02] transition-all flex items-center gap-2 shadow-xl shadow-slate-900/10 dark:shadow-white/5 active:scale-95"
               >
                 <FileText size={16} />
                 Facture
               </Link>
            </div>
          </header>

          {/* AI Quick Generation Card - More Compact & Professional */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 dark:from-slate-800 dark:to-slate-900 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group border border-white/5">
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-4 space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-sky-500/20 flex items-center justify-center text-sky-400 mb-4">
                  <Wand2 size={24} />
                </div>
                <h2 className="text-2xl font-bold text-white tracking-tight">Générateur Magique</h2>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">IA SmartDevis </p>
              </div>
              
              <div className="lg:col-span-8">
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-2 rounded-[2rem] flex flex-col md:flex-row gap-2">
                  <input 
                    className="flex-1 bg-transparent text-white outline-none px-6 py-4 text-sm font-medium placeholder:text-slate-500"
                    placeholder="Décrivez votre projet (ex: Logo pour une startup, 500€, 1 semaine...)"
                    value={quickPrompt}
                    onChange={(e) => setQuickPrompt(e.target.value)}
                  />
                  <div className="flex gap-2">
                    <Link 
                      href={`/dashboard/invoices/new?type=quote&prompt=${encodeURIComponent(quickPrompt)}`}
                      className={cn(
                        "px-8 py-4 bg-white/10 text-white font-bold text-[10px] uppercase tracking-widest rounded-2xl hover:bg-white/20 transition-all flex items-center gap-2 border border-white/10",
                        !quickPrompt && "opacity-30 pointer-events-none"
                      )}
                    >
                      Devis
                    </Link>
                    <Link 
                      href={`/dashboard/invoices/new?type=invoice&prompt=${encodeURIComponent(quickPrompt)}`}
                      className={cn(
                        "px-8 py-4 bg-sky-600 text-slate-950 font-bold text-[10px] uppercase tracking-widest rounded-2xl hover:bg-sky-500 transition-all shadow-lg shadow-sky-600/20 active:scale-95 flex items-center gap-2",
                        !quickPrompt && "opacity-30 pointer-events-none"
                      )}
                    >
                      <Sparkles size={14} />
                      Facture
                    </Link>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Decorative Elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-sky-600/10 rounded-full blur-[100px] -mr-32 -mt-32" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-[100px] -ml-32 -mb-32" />
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard 
              title="Total Facturé" 
              value={formatValue(stats.total_invoiced)} 
              icon={<TrendingUp size={20} />}
              color="sky"
              trend={`${stats.growth >= 0 ? '+' : ''}${stats.growth.toFixed(0)}% vs mois dernier`}
            />
            <StatCard 
              title="Total Encaissé" 
              value={formatValue(stats.total_paid)} 
              icon={<CheckCircle2 size={20} />}
              color="green"
              trend={`${stats.paid_percentage.toFixed(0)}% payé`}
            />
            <StatCard 
              title="En attente" 
              value={formatValue(stats.total_pending)} 
              icon={<Clock size={20} />}
              color="amber"
              trend={stats.total_pending > 0 ? "Action requise" : "Tout est à jour"}
            />
            <StatCard 
              title="En retard" 
              value={formatValue(stats.total_overdue)} 
              icon={<AlertCircle size={20} />}
              color="red"
              trend={stats.total_overdue > 0 ? "Critique" : "Aucun retard"}
            />
          </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Invoices */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xl font-bold tracking-tight">Dernières factures</h2>
              <Link href="/dashboard/invoices" className="flex items-center gap-2 text-sky-600 font-bold text-[10px] uppercase tracking-widest hover:gap-3 transition-all">
                Voir tout
                <ArrowRight size={12} />
              </Link>
            </div>
            
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
              {recentInvoices.length > 0 ? (
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {recentInvoices.map((invoice) => (
                    <Link key={invoice.id} href={`/dashboard/invoices/${invoice.id}`} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-slate-50 dark:bg-slate-950 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-white dark:group-hover:bg-slate-900 transition-colors border border-transparent group-hover:border-slate-200 dark:group-hover:border-slate-800">
                          <FileText size={20} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white uppercase tracking-tight text-base">#{invoice.number}</p>
                          <p className="text-xs font-medium text-slate-500">{invoice.clients?.name || 'Client inconnu'}</p>
                        </div>
                      </div>
                      <div className="text-right flex flex-col items-end gap-1.5">
                        <p className="font-bold text-base">{formatValue(invoice.total_amount)}</p>
                        <StatusBadge status={invoice.status} />
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="py-16 text-center">
                  <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                    <FileText size={32} />
                  </div>
                  <p className="text-slate-500 font-bold text-sm">Aucune facture récente.</p>
                    <Link href="/dashboard/invoices/new?type=invoice" className="text-sky-600 text-[10px] font-bold uppercase tracking-widest mt-1 inline-block">Créer une facture</Link>

                </div>
              )}
            </div>
          </div>

          {/* Quick Actions / Analytics Tip */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold tracking-tight px-1">Analyse rapide</h2>
            
            <div className="bg-slate-900 dark:bg-sky-600 p-6 rounded-3xl text-white dark:text-slate-950 relative overflow-hidden group shadow-xl shadow-slate-900/10 dark:shadow-sky-600/10 min-h-[280px] flex flex-col justify-between">
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-white/10 backdrop-blur-md flex items-center justify-center">
                    <TrendingUp size={16} />
                  </div>
                  <h3 className="text-lg font-bold">Santé Financière</h3>
                </div>
                
                <p className="text-sky-200 dark:text-sky-100 font-medium text-xs leading-relaxed mb-6">
                  {stats.total_invoiced > 0 
                    ? `${Math.round((stats.total_paid / stats.total_invoiced) * 100)}% de vos revenus sont sécurisés.`
                    : "Commencez à facturer pour visualiser votre trésorerie."}
                </p>

                <div className="space-y-2 mb-8">
                  <div className="flex justify-between text-[9px] font-bold uppercase tracking-widest">
                    <span>Recouvrement</span>
                    <span>{stats.total_invoiced > 0 ? Math.round((stats.total_paid / stats.total_invoiced) * 100) : 0}%</span>
                  </div>
                  <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-white h-full transition-all duration-1000 ease-out" 
                      style={{ width: `${stats.total_invoiced > 0 ? (stats.total_paid / stats.total_invoiced) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>
              
              <Link 
                href="/dashboard/analytics" 
                className="relative z-10 w-full py-3.5 bg-white text-slate-950 font-bold text-sm rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg"
              >
                Voir les analyses
                <ArrowRight size={16} />
              </Link>
              
              <TrendingUp size={100} className="absolute -bottom-6 -right-6 text-white/5 group-hover:scale-110 transition-transform pointer-events-none" />
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                  <PlusCircle size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-xs">Gestion Proactive</h3>
                  <p className="text-slate-500 text-[9px] font-bold uppercase tracking-widest mt-0.5">Relances</p>
                </div>
              </div>
              <p className="text-slate-500 text-xs font-medium leading-relaxed">Notifications pour ne jamais manquer une échéance.</p>
              <button className="text-sky-600 font-bold text-[10px] uppercase tracking-widest text-left hover:translate-x-1 transition-transform inline-flex items-center gap-2">
                Configurer
                <ArrowRight size={12} />
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }
  
  function StatCard({ title, value, icon, color, trend }: { title: string, value: string, icon: React.ReactNode, color: string, trend?: string }) {
    const colors: Record<string, string> = {
      sky: "bg-sky-50 dark:bg-sky-500/10 text-sky-600 border-sky-100 dark:border-sky-500/20",
      green: "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 border-emerald-100 dark:border-emerald-500/20",
      amber: "bg-amber-50 dark:bg-amber-500/10 text-amber-600 border-amber-100 dark:border-amber-500/20",
      red: "bg-red-50 dark:bg-red-500/10 text-red-600 border-red-100 dark:border-red-500/20",
    }

    const trendColors: Record<string, string> = {
      sky: "text-sky-600/60 dark:text-sky-400/60",
      green: "text-emerald-600/60 dark:text-emerald-400/60",
      amber: "text-amber-600/60 dark:text-amber-400/60",
      red: "text-red-600/60 dark:text-red-400/60",
    }

    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-sm group hover:border-slate-300 dark:hover:border-slate-700 transition-all">
        <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-6 border transition-transform group-hover:scale-110", colors[color])}>
          {icon}
        </div>
        <div>
          <p className="text-slate-400 font-bold uppercase tracking-[0.15em] text-[9px] mb-1">{title}</p>
          <h3 className="text-2xl font-bold tracking-tight mb-1">{value}</h3>
          {trend && (
            <p className={cn("text-[9px] font-bold uppercase tracking-widest", trendColors[color])}>
              {trend}
            </p>
          )}
        </div>
      </div>
    )
  }
