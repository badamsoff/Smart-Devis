'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { 
  BarChart3, 
  TrendingUp, 
  Target, 
  Clock, 
  CheckCircle2, 
  ArrowUpRight, 
    ArrowDownRight,
    AlertCircle,
    Filter,
  Calendar,
  DollarSign,
  Activity,
  Zap,
  Flame,
  Snowflake,
  PieChart,
  Users,
  Briefcase
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useProfile } from '@/components/ProfileProvider'
import { cn, formatCurrency } from '@/lib/utils'

const STAGES = [
  { id: 'new', label: 'Nouveau', color: 'bg-blue-500' },
  { id: 'qualified', label: 'Qualifié', color: 'bg-indigo-500' },
  { id: 'contacted', label: 'Contacté', color: 'bg-purple-500' },
  { id: 'sent', label: 'Envoyé', color: 'bg-sky-500' },
  { id: 'negotiation', label: 'Négociation', color: 'bg-amber-500' },
  { id: 'won', label: 'Gagné', color: 'bg-emerald-500' },
  { id: 'lost', label: 'Perdu', color: 'bg-red-500' },
]

export default function AnalyticsPage() {
  const { activeCompanyId, profile } = useProfile()
  const [data, setData] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const supabase = createClient()
    const currency = profile?.currency || 'XOF'


  useEffect(() => {
    if (activeCompanyId) {
      fetchAnalyticsData()
    }
  }, [activeCompanyId])

  const fetchAnalyticsData = async () => {
    setLoading(true)
    const { data: allDocs, error } = await supabase
      .from('invoices')
      .select('*')
      .eq('user_id', activeCompanyId)

    if (error || !allDocs) {
      setLoading(false)
      return
    }

    const quotes = allDocs.filter(d => d.type === 'quote')
    const invoices = allDocs.filter(d => d.type === 'invoice')

    // Calculations
    const totalQuotes = quotes.length
    const wonCount = quotes.filter(q => q.status === 'won').length
    const lostCount = quotes.filter(q => q.status === 'lost').length
    const conversionRate = totalQuotes > 0 ? (wonCount / totalQuotes) * 100 : 0

    // Revenue stats
    const totalInvoiced = invoices.reduce((acc, inv) => acc + (inv.total_amount || 0), 0)
    const totalPaid = invoices.reduce((acc, inv) => acc + (Number(inv.amount_paid) || 0), 0)
    const totalPending = Math.max(0, totalInvoiced - totalPaid)

    // Forecasted Revenue (Weighted)
    const forecastedRevenue = quotes.reduce((acc, q) => {
      if (q.status === 'won' || q.status === 'lost') return acc
      const value = Number(q.deal_value || q.total_amount || 0)
      const prob = (Number(q.probability) || 0) / 100
      return acc + (value * prob)
    }, 0)

    // Stage counts
    const stageData = STAGES.map(stage => ({
      ...stage,
      count: quotes.filter(q => (q.status || 'new') === stage.id).length
    }))

    // Conversion Funnel Logic
    // Total in the funnel (everything except lost at very beginning if that's even possible)
    const totalFunnel = quotes.length
    
    // Qualified funnel (has moved past 'new')
    const qualCount = quotes.filter(q => ['qualified', 'contacted', 'sent', 'negotiation', 'won', 'lost'].includes(q.status) && q.status !== 'new').length
    const step1Conv = totalFunnel > 0 ? (qualCount / totalFunnel) * 100 : 0

    // Sent funnel (actually proposed)
    const sentCount = quotes.filter(q => ['sent', 'negotiation', 'won', 'lost'].includes(q.status)).length
    const step2Conv = sentCount > 0 ? (wonCount / sentCount) * 100 : 0


    // Average Cycle Time
    const wonQuotes = quotes.filter(q => q.status === 'won' && q.won_at)
    const totalDays = wonQuotes.reduce((acc, q) => {
      const start = new Date(q.created_at)
      const end = new Date(q.won_at)
      const diff = Math.max(0, (end.getTime() - start.getTime()) / (1000 * 3600 * 24))
      return acc + diff
    }, 0)
    const avgCycle = wonQuotes.length > 0 ? Math.round(totalDays / wonQuotes.length) : 0

    setData({
      total: totalQuotes,
      wonCount,
      conversionRate,
      forecastedRevenue,
      totalInvoiced,
      totalPaid,
      totalPending,
      stageData,
      step1Conv,
      step2Conv,
      avgCycle,
      quotes,
      invoices
    })
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-64 gap-6">
        <div className="w-16 h-16 border-4 border-slate-200 dark:border-slate-800 border-t-sky-600 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Analyse du pipeline intelligent...</p>
      </div>
    )
  }

  return (
    <div className="space-y-12 pb-24">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <h1 className="text-4xl font-black tracking-tight mb-2">Business Intelligence</h1>
          <p className="text-slate-500 font-medium italic">Analysez votre performance commerciale et vos prévisions de revenus.</p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={fetchAnalyticsData}
            className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 transition-all text-slate-500"
          >
            <Activity size={18} />
          </button>
        </div>
      </header>

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard 
          icon={<DollarSign className="text-sky-600" />} 
          label="Chiffre d'Affaires" 
          value={formatCurrency(data.totalPaid, currency)} 
          subtext="Encaissements réels"
          trend="Payé" 
          positive={true}
        />
        <KpiCard 
          icon={<AlertCircle className="text-amber-500" />} 
          label="Reste à Recouvrer" 
          value={formatCurrency(data.totalPending, currency)} 
          subtext="Factures en attente"
          trend="Dû" 
          positive={false}
        />
        <KpiCard 
          icon={<TrendingUp className="text-emerald-500" />} 
          label="Pipeline Pondéré" 
          value={formatCurrency(data.forecastedRevenue, currency)} 
          subtext="Potentiel à court terme"
          trend="Prévision" 
          positive={true}
        />
        <KpiCard 
          icon={<Target className="text-indigo-500" />} 
          label="Taux de Closing" 
          value={`${Math.round(data.step2Conv)}%`} 
          subtext="Offre envoyée → Gagné"
          trend="Performance" 
          positive={data.step2Conv > 30}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Stage Funnel Chart */}
        <section className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 p-10 space-y-8 shadow-sm">
          <header className="flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-black tracking-tight flex items-center gap-3">
                <BarChart3 className="text-sky-600" size={24} />
                Tunnel de Vente (Funnel)
              </h3>
              <p className="text-slate-500 text-sm font-medium italic">Distribution de vos opportunités par étape.</p>
            </div>
          </header>

          <div className="space-y-6">
            {data.stageData.map((stage: any, idx: number) => {
              const percentage = data.total > 0 ? (stage.count / data.total) * 100 : 0
              return (
                <div key={stage.id} className="group">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-black uppercase tracking-widest text-slate-400">{stage.label}</span>
                    <span className="text-sm font-black">{stage.count} <span className="text-[10px] text-slate-400 font-medium">({Math.round(percentage)}%)</span></span>
                  </div>
                  <div className="h-4 bg-slate-50 dark:bg-slate-800/50 rounded-full overflow-hidden p-1">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 1, delay: idx * 0.1 }}
                      className={cn("h-full rounded-full shadow-sm", stage.color)}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Conversion Stats */}
        <section className="bg-slate-900 text-white rounded-[3rem] p-10 space-y-10 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
            <Zap size={120} />
          </div>

          <div>
            <h3 className="text-2xl font-black tracking-tight mb-2">Efficiency Rates</h3>
            <p className="text-slate-400 text-sm font-medium">Analyse des goulots d'étranglement.</p>
          </div>

          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Nouveau → Qualifié</p>
                <span className="text-sky-400 font-black text-lg">{Math.round(data.step1Conv)}%</span>
              </div>
              <p className="text-xs text-slate-400 italic leading-relaxed">Capacité à identifier des opportunités réelles.</p>
            </div>

            <div className="w-full h-px bg-slate-800" />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Proposition → Gagné</p>
                <span className="text-emerald-400 font-black text-lg">{Math.round(data.step2Conv)}%</span>
              </div>
              <p className="text-xs text-slate-400 italic leading-relaxed">Taux de "Closing" sur vos offres envoyées.</p>
            </div>

            <div className="pt-8">
              <div className="p-6 bg-slate-800/50 rounded-3xl border border-slate-700">
                <p className="text-[10px] font-black uppercase tracking-widest text-amber-500 mb-2">Insight IA</p>
                <p className="text-sm text-slate-300 font-medium leading-relaxed">
                  {data.step2Conv < 30 
                    ? "Votre taux de closing est inférieur à la moyenne du secteur. Essayez de relancer vos clients 3 jours après l'envoi." 
                    : "Excellente performance ! Vous convertissez vos offres avec une grande efficacité."}
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Forecast Section */}
      <section className="bg-white dark:bg-slate-900 rounded-[3rem] border border-slate-100 dark:border-slate-800 p-10 shadow-sm relative overflow-hidden">
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
            <div>
              <h3 className="text-2xl font-black tracking-tight mb-2">Prévisions de Trésorerie</h3>
              <p className="text-slate-500 text-sm font-medium italic">Vue pondérée de votre futur chiffre d'affaires.</p>
            </div>
              <div className="px-6 py-4 bg-sky-50 dark:bg-sky-950/20 rounded-3xl border border-sky-100 dark:border-sky-900/50">
                 <p className="text-[9px] font-bold text-sky-600 uppercase tracking-widest mb-1">Total Pipeline</p>
                 <p className="text-2xl font-black text-sky-950 dark:text-sky-400">
                   {formatCurrency(data.quotes.reduce((acc: number, q: any) => acc + (q.deal_value || 0), 0), currency)}
                 </p>
              </div>
           </div>
  
           <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="p-8 bg-slate-50 dark:bg-slate-800/50 rounded-3xl space-y-4">
                 <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center shadow-sm text-orange-500">
                    <Flame size={24} />
                 </div>
                 <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Probabilité Haute (75%+)</p>
                 <p className="text-xl font-black">
                   {formatCurrency(data.quotes.filter((q: any) => q.probability >= 75).reduce((acc: number, q: any) => acc + (q.deal_value || 0), 0), currency)}
                 </p>
              </div>
  
              <div className="p-8 bg-slate-50 dark:bg-slate-800/50 rounded-3xl space-y-4">
                 <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center shadow-sm text-amber-500">
                    <Zap size={24} />
                 </div>
                 <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Probabilité Moyenne (40-74%)</p>
                 <p className="text-xl font-black">
                   {formatCurrency(data.quotes.filter((q: any) => q.probability >= 40 && q.probability < 75).reduce((acc: number, q: any) => acc + (q.deal_value || 0), 0), currency)}
                 </p>
              </div>
  
              <div className="p-8 bg-slate-50 dark:bg-slate-800/50 rounded-3xl space-y-4">
                 <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center shadow-sm text-blue-400">
                    <Snowflake size={24} />
                 </div>
                 <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Probabilité Faible ({"<"}40%)</p>
                 <p className="text-xl font-black">
                   {formatCurrency(data.quotes.filter((q: any) => q.probability < 40).reduce((acc: number, q: any) => acc + (q.deal_value || 0), 0), currency)}
                 </p>
              </div>

         </div>
      </section>
    </div>
  )
}

function KpiCard({ icon, label, value, trend, subtext, positive }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm space-y-4 group hover:border-sky-600/50 transition-all"
    >
      <div className="flex items-center justify-between">
        <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800/50 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <div className={cn(
          "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter flex items-center gap-1",
          positive ? "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30" : "text-amber-600 bg-amber-50 dark:bg-amber-950/30"
        )}>
          {positive ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />}
          {trend}
        </div>
      </div>
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{label}</p>
        <h4 className="text-3xl font-black tracking-tight">{value}</h4>
        <p className="text-[10px] text-slate-400 font-medium italic mt-2">{subtext}</p>
      </div>
    </motion.div>
  )
}
