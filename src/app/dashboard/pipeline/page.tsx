'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { 
  Layout, 
  Search, 
  Plus, 
  Filter, 
  MoreVertical, 
  Calendar, 
  Mail, 
  ArrowRight,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Users,
  Briefcase,
  DollarSign,
  Percent,
  MessageSquare,
  Tag,
  Zap,
  Flame,
  Snowflake,
  Activity,
  Share2,
  ExternalLink
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useProfile } from '@/components/ProfileProvider'
import { useRouter } from 'next/navigation'
import { cn, formatCurrency, getCurrencySymbol } from '@/lib/utils'

const COLUMNS = [
  { id: 'new', label: 'Nouveau', icon: Plus, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-950/20' },
  { id: 'qualified', label: 'Qualifié', icon: Users, color: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-950/20' },
  { id: 'contacted', label: 'Contacté', icon: MessageSquare, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-950/20' },
  { id: 'sent', label: 'Proposition envoyée', icon: Mail, color: 'text-sky-500', bg: 'bg-sky-50 dark:bg-sky-950/20' },
  { id: 'negotiation', label: 'Négociation', icon: TrendingUp, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-950/20' },
  { id: 'won', label: 'Gagné', icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-950/20' },
  { id: 'lost', label: 'Perdu', icon: XCircle, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-950/20' },
]

const TAG_COLORS = {
  'chaud': 'text-orange-500 bg-orange-50 dark:bg-orange-950/30',
  'tiède': 'text-amber-500 bg-amber-50 dark:bg-amber-950/30',
  'froid': 'text-blue-500 bg-blue-50 dark:bg-blue-950/30',
}

export default function PipelinePage() {
  const { activeCompanyId, profile } = useProfile()
  const [quotes, setQuotes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [editingQuote, setEditingQuote] = useState<any>(null)
    const supabase = createClient()
    const router = useRouter()
  
    const currency = profile?.currency || 'XOF'


  useEffect(() => {
    if (activeCompanyId) {
      fetchQuotes()
    }
  }, [activeCompanyId])

  const fetchQuotes = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('invoices')
      .select('*, clients(company_name)')
      .eq('user_id', activeCompanyId)
      .eq('type', 'quote')
      .order('created_at', { ascending: false })
    
    if (!error) setQuotes(data || [])
    setLoading(false)
  }

  const updateQuoteStatus = async (quoteId: string, newStatus: string) => {
    const updateData: any = { status: newStatus }
    if (newStatus === 'won') {
      updateData.won_at = new Date().toISOString()
    }

    const { error } = await supabase
      .from('invoices')
      .update(updateData)
      .eq('id', quoteId)

    if (!error) {
      setQuotes(quotes.map(q => q.id === quoteId ? { ...q, ...updateData } : q))
      
      if (newStatus === 'won' && activeCompanyId) {
        await supabase.from('notifications').insert([{
          user_id: activeCompanyId,
          title: '🔥 Deal Gagné !',
          message: `Félicitations ! Le deal pour le document #${quotes.find(q => q.id === quoteId)?.number} est passé en status "Gagné".`,
          type: 'success'
        }])
      }
    }
  }

  const updateQuoteFields = async (quoteId: string, fields: any) => {
    const { error } = await supabase
      .from('invoices')
      .update(fields)
      .eq('id', quoteId)

    if (!error) {
      setQuotes(quotes.map(q => q.id === quoteId ? { ...q, ...fields } : q))
      setEditingQuote(null)
    }
  }

  const filteredQuotes = quotes.filter(quote => 
    quote.clients?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    quote.notes?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    quote.clients?.company_name?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-64 gap-6">
        <div className="w-16 h-16 border-4 border-slate-200 dark:border-slate-800 border-t-sky-600 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Chargement du pipeline commercial...</p>
      </div>
    )
  }

  return (
    <div className="space-y-12 pb-24">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <h1 className="text-4xl font-black tracking-tight mb-2">Pipeline de Ventes</h1>
          <p className="text-slate-500 font-medium italic">Gérez vos opportunités commerciales et suivez l'avancement de vos devis.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" size={16} />
            <input 
              type="text" 
              placeholder="Rechercher une opportunité..."
              className="pl-12 pr-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600 transition-all font-medium text-sm w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => router.push('/dashboard/invoices/new?type=quote')}
            className="px-6 py-3 bg-sky-600 text-slate-950 font-bold rounded-xl hover:bg-sky-500 transition-all shadow-xl shadow-sky-600/20 flex items-center gap-2 text-sm"
          >
            <Plus size={18} />
            Nouveau Devis
          </button>
        </div>
      </header>

      {/* Kanban Board */}
      <div className="flex gap-6 overflow-x-auto pb-8 snap-x custom-scrollbar min-h-[700px]">
        {COLUMNS.map((column) => (
          <div key={column.id} className="flex-shrink-0 w-80 snap-start">
            <div className={cn("p-5 rounded-t-[2.5rem] border-x border-t border-slate-200 dark:border-slate-800 flex items-center justify-between", column.bg)}>
              <div className="flex items-center gap-3">
                <div className={cn("p-2 rounded-lg bg-white dark:bg-slate-800 shadow-sm", column.color)}>
                  <column.icon size={18} />
                </div>
                <h3 className="font-black text-sm uppercase tracking-wider">{column.label}</h3>
              </div>
              <span className="bg-white dark:bg-slate-800 px-3 py-1 rounded-full text-[10px] font-black shadow-sm">
                {filteredQuotes.filter(q => (q.status || 'new') === column.id).length}
              </span>
            </div>
            
            <div className="p-4 bg-slate-100/50 dark:bg-slate-900/30 border-x border-b border-slate-200 dark:border-slate-800 rounded-b-[2.5rem] min-h-[600px] space-y-4">
              {filteredQuotes
                .filter(q => (q.status || 'new') === column.id)
                .map((quote) => (
                  <motion.div 
                    layoutId={quote.id}
                    key={quote.id}
                    className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm hover:border-sky-600/50 hover:shadow-xl hover:shadow-sky-600/5 transition-all group relative cursor-grab active:cursor-grabbing"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate">{quote.clients?.name}</p>
                            {quote.clients?.company_name && (
                              <span className="text-[10px] text-slate-300 font-medium truncate">• {quote.clients.company_name}</span>
                            )}
                          </div>
                        <h4 className="font-bold text-sm leading-snug group-hover:text-sky-600 transition-colors line-clamp-2">{quote.notes || `Devis #${quote.number}`}</h4>
                      </div>
                      <div className="dropdown relative ml-2">
                        <button 
                          onClick={() => setEditingQuote(quote)}
                          className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg transition-colors"
                        >
                          <MoreVertical size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="space-y-1">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                          <DollarSign size={8} /> Deal Value
                        </p>
                          <p className="font-black text-xs text-slate-900 dark:text-white">
                            {formatCurrency(quote.deal_value || 0, currency)}
                          </p>

                      </div>
                      <div className="space-y-1">
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                          <Percent size={8} /> Probabilité
                        </p>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-sky-500 transition-all duration-500" 
                              style={{ width: `${quote.probability || 0}%` }}
                            />
                          </div>
                          <span className="font-bold text-[10px] text-slate-600 dark:text-slate-400">{quote.probability || 0}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mb-4 px-3 py-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                      <div className="flex items-center gap-2 text-slate-500">
                        <Clock size={12} className="text-slate-400" />
                        <span className="text-[10px] font-medium italic">
                          {quote.last_contacted_at 
                            ? `Contacté le ${new Date(quote.last_contacted_at).toLocaleDateString('fr-FR')}`
                            : 'Jamais contacté'}
                        </span>
                      </div>
                      <div className={cn(
                        "px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-tighter flex items-center gap-1",
                        TAG_COLORS[quote.tag as keyof typeof TAG_COLORS] || TAG_COLORS['tiède']
                      )}>
                        {quote.tag === 'chaud' && <Flame size={10} />}
                        {quote.tag === 'tiède' && <Zap size={10} />}
                        {quote.tag === 'froid' && <Snowflake size={10} />}
                        {quote.tag || 'tiède'}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-50 dark:border-slate-800 flex items-center justify-between">
                      <select 
                        className="text-[9px] font-black uppercase tracking-widest bg-slate-50 dark:bg-slate-800 border-none rounded-lg focus:ring-1 focus:ring-sky-600 px-2 py-1 appearance-none cursor-pointer"
                        value={quote.status || 'new'}
                        onChange={(e) => updateQuoteStatus(quote.id, e.target.value)}
                      >
                        {COLUMNS.map(c => (
                          <option key={c.id} value={c.id}>{c.label}</option>
                        ))}
                      </select>
                        <div className="flex items-center gap-1">
                          <button 
                             onClick={() => window.open(`/portal/${quote.id}`, '_blank')}
                             className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-slate-400 hover:text-sky-600 transition-all"
                             title="Ouvrir Portail Client"
                          >
                            <ExternalLink size={14} />
                          </button>
                          <button 
                             onClick={() => {
                               const url = `${window.location.origin}/portal/${quote.id}`;
                               navigator.clipboard.writeText(url);
                               alert('Lien copié dans le presse-papier !');
                             }}
                             className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-slate-400 hover:text-sky-600 transition-all"
                             title="Copier le lien"
                          >
                            <Share2 size={14} />
                          </button>
                          {quote.status === 'won' ? (
                            <div className="flex items-center gap-1">
                              <button 
                                 onClick={() => router.push(`/dashboard/invoices/new?quoteId=${quote.id}&deposit=30`)}
                                 className="p-2 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg text-emerald-600 hover:bg-emerald-600 hover:text-white transition-all"
                                 title="Facture d'Acompte (30%)"
                              >
                                <Percent size={14} />
                              </button>
                              <button 
                                 onClick={() => router.push(`/dashboard/invoices/new?quoteId=${quote.id}`)}
                                 className="p-2 bg-sky-50 dark:bg-sky-950/30 rounded-lg text-sky-600 hover:bg-sky-600 hover:text-white transition-all"
                                 title="Facture Solde"
                              >
                                <CheckCircle2 size={14} />
                              </button>
                            </div>
                          ) : (
                            <button 
                               onClick={() => router.push(`/dashboard/invoices/new?quoteId=${quote.id}`)}
                               className="p-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-slate-400 hover:text-emerald-500 transition-all"
                               title="Convertir en Facture"
                            >
                              <Briefcase size={14} />
                            </button>
                          )}
                        </div>

                    </div>
                  </motion.div>
                ))}

              {(filteredQuotes.filter(q => (q.status || 'new') === column.id).length === 0) && (
                <div className="h-32 flex items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2rem] opacity-20">
                  <AlertCircle size={24} />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingQuote && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingQuote(null)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800"
            >
              <div className="p-8 space-y-8">
                <header className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-black tracking-tight">Détails de l'Opportunité</h2>
                    <p className="text-slate-500 text-sm font-medium italic">Mettez à jour les informations stratégiques du deal.</p>
                  </div>
                  <button onClick={() => setEditingQuote(null)} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-400 hover:text-slate-950 dark:hover:text-white transition-all">
                    <XCircle size={20} />
                  </button>
                </header>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                      <DollarSign size={10} /> Valeur du Deal
                    </label>
                    <div className="relative">
                      <input 
                        type="number" 
                        value={editingQuote.deal_value || ''}
                        onChange={(e) => setEditingQuote({ ...editingQuote, deal_value: parseFloat(e.target.value) })}
                        className="w-full pl-10 pr-4 py-4 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-bold text-sm"
                          placeholder="Ex: 5000"
                        />
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">{getCurrencySymbol(currency)}</span>
                      </div>

                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                      <Percent size={10} /> Probabilité
                    </label>
                    <div className="relative">
                      <input 
                        type="number" 
                        min="0"
                        max="100"
                        value={editingQuote.probability || ''}
                        onChange={(e) => setEditingQuote({ ...editingQuote, probability: parseInt(e.target.value) })}
                        className="w-full pl-4 pr-10 py-4 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-bold text-sm"
                        placeholder="Ex: 75"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">%</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                      <Tag size={10} /> Tag Prospect
                    </label>
                    <select 
                      value={editingQuote.tag || 'tiède'}
                      onChange={(e) => setEditingQuote({ ...editingQuote, tag: e.target.value })}
                      className="w-full px-4 py-4 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-bold text-sm appearance-none"
                    >
                      <option value="chaud">🔥 Chaud</option>
                      <option value="tiède">⚡ Tiède</option>
                      <option value="froid">❄️ Froid</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                      <Calendar size={10} /> Dernier Contact
                    </label>
                    <input 
                      type="date" 
                      value={editingQuote.last_contacted_at ? new Date(editingQuote.last_contacted_at).toISOString().split('T')[0] : ''}
                      onChange={(e) => setEditingQuote({ ...editingQuote, last_contacted_at: e.target.value })}
                      className="w-full px-4 py-4 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-bold text-sm"
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <button 
                    onClick={() => setEditingQuote(null)}
                    className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-black rounded-2xl hover:bg-slate-200 transition-all text-sm"
                  >
                    Annuler
                  </button>
                  <button 
                    onClick={() => updateQuoteFields(editingQuote.id, {
                      deal_value: editingQuote.deal_value,
                      probability: editingQuote.probability,
                      tag: editingQuote.tag,
                      last_contacted_at: editingQuote.last_contacted_at
                    })}
                    className="flex-[2] py-4 bg-sky-600 text-slate-950 font-black rounded-2xl hover:bg-sky-500 transition-all shadow-xl shadow-sky-600/20 text-sm"
                  >
                    Enregistrer les modifications
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
