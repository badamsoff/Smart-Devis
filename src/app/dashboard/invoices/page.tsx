'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { Plus, Search, FileText, Download, MoreVertical, Filter, Calendar, Edit3, Trash2, Zap, LayoutGrid, List, AlertCircle, CreditCard, CheckCircle2, Loader2, ArrowRight, Copy } from 'lucide-react'
import { formatCurrency, cn } from '@/lib/utils'
import { useToast } from '@/components/ui/Toast'
import { useProfile } from '@/components/ProfileProvider'
import { StatusBadge } from '@/components/StatusBadge'
import { motion, AnimatePresence } from 'framer-motion'
import { Modal } from '@/components/ui/Modal'

export default function InvoicesPage() {
  const { activeCompanyId, profile, role } = useProfile()
  const [invoices, setInvoices] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table')
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null)
  const [paymentAmount, setPaymentAmount] = useState(0)
  const [isPaying, setIsPaying] = useState(false)
  
  const supabase = createClient()
  const { toast } = useToast()
  const isAdmin = role === 'admin'

  useEffect(() => {
    if (activeCompanyId) {
      fetchInvoices()
    }
  }, [activeCompanyId])

  const fetchInvoices = async () => {
    if (!activeCompanyId) return
    setLoading(true)
    const { data, error } = await supabase
      .from('invoices')
      .select('*, clients(name)')
      .eq('user_id', activeCompanyId)
      .order('created_at', { ascending: false })
    
    if (!error) setInvoices(data || [])
    setLoading(false)
  }

  const handlePayment = async () => {
    if (!selectedInvoice || paymentAmount <= 0) return
    setIsPaying(true)

    const newAmountPaid = (selectedInvoice.amount_paid || 0) + paymentAmount
    const newStatus = newAmountPaid >= selectedInvoice.total_amount ? 'paid' : 'partially_paid'

    const { error } = await supabase
      .from('invoices')
      .update({ 
        amount_paid: newAmountPaid,
        status: newStatus,
        last_payment_at: new Date().toISOString()
      })
      .eq('id', selectedInvoice.id)

    if (!error) {
      toast(`Paiement de ${formatCurrency(paymentAmount, selectedInvoice.currency)} enregistré`)
      setPaymentModalOpen(false)
      fetchInvoices()
    } else {
      toast('Erreur lors de l\'enregistrement du paiement', 'error')
    }
    setIsPaying(false)
  }

    const exportToCSV = () => {
      if (invoices.length === 0) return

      const headers = ["Numéro", "Client", "Type", "Date", "Statut", "Montant", "Payé", "Devise"]
      const rows = filteredInvoices.map(i => [
        `"${i.number}"`,
        `"${i.clients?.name || ''}"`,
        i.type === 'quote' ? '"Devis"' : '"Facture"',
        i.issue_date,
        i.status,
        i.total_amount,
        i.amount_paid || 0,
        i.currency
      ])

      const csvContent = [
        headers.join(","),
        ...rows.map(r => r.join(","))
      ].join("\n")

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement("a")
      const url = URL.createObjectURL(blob)
      link.setAttribute("href", url)
      link.setAttribute("download", `export-compta-${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      toast('Export CSV généré avec succès')
    }

    const handleDuplicate = async (invoice: any) => {
      const { data: items } = await supabase.from('invoice_items').select('*').eq('invoice_id', invoice.id)
      
      const newInvoice = {
        ...invoice,
        id: undefined,
        number: `${invoice.number}-COPY`,
        status: 'draft',
        amount_paid: 0,
        last_payment_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      delete newInvoice.id
      delete newInvoice.clients

      const { data: created, error } = await supabase.from('invoices').insert([newInvoice]).select().single()
      
      if (!error && created) {
        if (items && items.length > 0) {
          const newItems = items.map(item => ({
            ...item,
            id: undefined,
            invoice_id: created.id,
            created_at: new Date().toISOString()
          }))
          await supabase.from('invoice_items').insert(newItems)
        }
        toast('Document dupliqué avec succès')
        fetchInvoices()
      } else {
        toast('Erreur lors de la duplication', 'error')
      }
    }

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer ce document ?')) return
    const { error } = await supabase.from('invoices').delete().eq('id', id)
    if (!error) {
      toast('Document supprimé')
      setInvoices(invoices.filter(i => i.id !== id))
    } else {
      toast('Erreur lors de la suppression', 'error')
    }
  }

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = 
      (invoice.number?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (invoice.clients?.name?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || invoice.status === statusFilter
    const matchesType = typeFilter === 'all' || invoice.type === typeFilter
    
    return matchesSearch && matchesStatus && matchesType
  })

  return (
    <div className="space-y-12 pb-24">
        <header className="flex flex-col md:flex-row md:justify-between md:items-end gap-8">
          <div>
            <h1 className="text-4xl font-black tracking-tight mb-2">Factures & Devis</h1>
            <p className="text-slate-500 font-medium italic">Gérez l'intégralité de vos documents commerciaux en un seul endroit.</p>
          </div>
          <div className="flex gap-4">
            <Link 
              href="/dashboard/invoices/new?type=quote" 
              className="px-6 py-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-slate-50 transition-all shadow-sm flex items-center gap-2"
            >
              <Zap size={18} className="text-amber-500" />
              Nouveau Devis
            </Link>
                <Link 
                  href="/dashboard/invoices/new?type=invoice" 
                  className="px-6 py-4 bg-sky-600 text-slate-950 font-black text-[10px] uppercase tracking-widest rounded-2xl hover:bg-sky-500 transition-all shadow-xl shadow-sky-600/20 flex items-center gap-2"
                >
                  <Plus size={18} />
                  Nouvelle Facture
                </Link>

          </div>
        </header>

      {/* Filters Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-[2.5rem] shadow-sm flex flex-col lg:flex-row gap-4 items-center">
          <div className="flex items-center gap-2 p-1 bg-slate-50 dark:bg-slate-800 rounded-2xl">
            <button 
              onClick={() => setTypeFilter('all')}
              className={cn(
                "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                typeFilter === 'all' ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              Tous
            </button>
            <button 
              onClick={() => setTypeFilter('invoice')}
              className={cn(
                "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                typeFilter === 'invoice' ? "bg-white dark:bg-slate-700 text-sky-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              Factures
            </button>
            <button 
              onClick={() => setTypeFilter('quote')}
              className={cn(
                "px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                typeFilter === 'quote' ? "bg-white dark:bg-slate-700 text-amber-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              Devis
            </button>
          </div>

          <div className="flex-1 relative group w-full lg:w-auto">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Rechercher par numéro ou client..."
              className="w-full pl-14 pr-6 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-medium text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

            <div className="flex items-center gap-4 w-full lg:w-auto">
              <select 
                className="flex-1 lg:flex-none px-6 py-3.5 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-sky-600/20 font-black text-[10px] uppercase tracking-widest appearance-none min-w-[180px] cursor-pointer"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">Tous les statuts</option>
                <option value="draft">Brouillon</option>
                <option value="sent">Envoyée</option>
                <option value="paid">Payée</option>
                <option value="partially_paid">Partiel</option>
                <option value="overdue">En retard</option>
              </select>

                {isAdmin && (
                  <button 
                    onClick={exportToCSV}
                    className="flex items-center gap-2 px-6 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 hover:text-sky-600 font-black text-[10px] uppercase tracking-widest rounded-2xl transition-all shadow-sm shrink-0"
                  >
                    <Download size={14} />
                    Exporter
                  </button>
                )}

            </div>
        </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-48 gap-6">
          <div className="w-16 h-16 border-4 border-slate-200 dark:border-slate-800 border-t-sky-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 font-black uppercase tracking-widest text-xs">Synchronisation des documents...</p>
        </div>
      ) : filteredInvoices.length > 0 ? (
        viewMode === 'table' ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[3rem] shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-50 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Référence & Type</th>
            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Client</th>
            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Émission</th>
            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">Statut</th>
            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Total</th>
            <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50 dark:divide-slate-800 font-medium">
            {filteredInvoices.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                  <td className="px-6 py-2">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-white dark:group-hover:bg-slate-700 transition-all shadow-sm">
                        <FileText size={16} />
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-black text-[11px] uppercase tracking-tight">#{invoice.number}</span>
                          <span className={cn(
                            "text-[6px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-lg inline-block w-fit shadow-sm",
                            invoice.type === 'quote' ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-500" : "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-500"
                          )}>
                            {invoice.type === 'quote' ? 'Devis' : 'Facture'}
                          </span>
                          {invoice.is_recurring && (
                            <span className="text-[5px] font-black uppercase tracking-widest bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-500 px-1 py-0.5 rounded ml-1 animate-pulse">
                              <Zap size={6} className="inline mr-0.5" /> Récurrent
                            </span>
                          )}
                        </div>
                      </div>
                  </td>
                  <td className="px-6 py-2 font-bold text-[11px]">{invoice.clients?.name}</td>
                  <td className="px-6 py-2">
                    <div className="flex items-center gap-1.5 text-slate-500 text-[9px]">
                      <Calendar size={11} className="text-slate-400" />
                      {new Date(invoice.issue_date).toLocaleDateString('fr-FR')}
                    </div>
                  </td>
                  <td className="px-6 py-2">
                    <StatusBadge status={invoice.status} />
                  </td>
                  <td className="px-6 py-2 text-right font-black text-xs">{formatCurrency(invoice.total_amount, invoice.currency)}</td>
                  <td className="px-6 py-2">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link 
                        href={`/dashboard/invoices/${invoice.id}`}
                        className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-sky-600 transition-all shadow-sm active:scale-95"
                        title="Voir les détails"
                      >
                        <FileText size={16} />
                      </Link>
                      {invoice.type === 'invoice' && invoice.status !== 'paid' && (
                            <button 
                              onClick={() => { setSelectedInvoice(invoice); setPaymentAmount(invoice.total_amount - (invoice.amount_paid || 0)); setPaymentModalOpen(true); }}
                              className="p-2 rounded-lg bg-sky-50 dark:bg-sky-500/10 text-sky-600 hover:bg-sky-600 hover:text-slate-950 transition-all shadow-sm active:scale-95"
                              title="Enregistrer un paiement"
                            >
                            <CreditCard size={16} />
                          </button>
                        )}
                        <button 
                          onClick={() => handleDuplicate(invoice)}
                          className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-sky-600 transition-all shadow-sm active:scale-95"
                          title="Dupliquer"
                        >
                          <Copy size={16} />
                        </button>
                      <Link 
                        href={`/dashboard/invoices/new?id=${invoice.id}&type=${invoice.type}`}
                        className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-amber-600 transition-all shadow-sm active:scale-95"
                        title="Modifier"
                      >
                        <Edit3 size={16} />
                      </Link>
                    <button 
                      onClick={() => handleDelete(invoice.id)}
                      className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-red-500 transition-all shadow-sm active:scale-95"
                      title="Supprimer"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
        </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredInvoices.map((invoice) => (
                <motion.div 
                  layout
                  key={invoice.id}
                  className="bg-white dark:bg-slate-900 p-4 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm hover:border-sky-600 transition-all group"
                >
                  <div className="flex justify-between items-start mb-3">
                     <div className={cn(
                        "w-9 h-9 rounded-xl flex items-center justify-center shadow-lg",
                        invoice.type === 'quote' ? "bg-amber-50 dark:bg-amber-900/30 text-amber-500" : "bg-sky-50 dark:bg-sky-900/30 text-sky-600"
                     )}>
                        <FileText size={16} />
                     </div>
                     <StatusBadge status={invoice.status} />
                  </div>
                  
                  <div className="space-y-0.5 mb-3">
                     <p className="text-[8px] font-black uppercase tracking-widest text-slate-400">#{invoice.number}</p>
                     <h3 className="text-sm font-black truncate">{invoice.clients?.name}</h3>
                  </div>
  
                  <div className="grid grid-cols-2 gap-2 mb-4">
                     <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700/50">
                        <p className="text-[7px] font-black uppercase tracking-widest text-slate-400 mb-0.5">Montant</p>
                        <p className="font-black text-[10px]">{formatCurrency(invoice.total_amount, invoice.currency)}</p>
                     </div>
                     <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700/50">
                        <p className="text-[7px] font-black uppercase tracking-widest text-slate-400 mb-0.5">Date</p>
                        <p className="font-black text-[10px]">{new Date(invoice.issue_date).toLocaleDateString('fr-FR')}</p>
                     </div>
                  </div>

                  <div className="flex gap-2">
                     <Link 
                        href={`/dashboard/invoices/${invoice.id}`}
                        className="flex-1 py-3 bg-slate-950 dark:bg-white text-white dark:text-slate-950 font-black rounded-xl hover:opacity-90 transition-all text-[9px] uppercase tracking-widest flex items-center justify-center gap-2"
                     >
                        Ouvrir <ArrowRight size={12} />
                     </Link>
                         {invoice.type === 'invoice' && invoice.status !== 'paid' && (
                              <button 
                                onClick={() => { setSelectedInvoice(invoice); setPaymentAmount(invoice.total_amount - (invoice.amount_paid || 0)); setPaymentModalOpen(true); }}
                                className="flex-1 py-3 bg-sky-600 text-slate-950 font-black rounded-xl hover:bg-sky-500 transition-all shadow-xl shadow-sky-600/20 text-[9px] uppercase tracking-widest flex items-center justify-center gap-2"
                              >
                              <CreditCard size={12} /> Payer
                            </button>
                         )}

                       <button 
                          onClick={() => handleDuplicate(invoice)}
                          className="p-3 bg-slate-50 dark:bg-slate-800 text-slate-400 rounded-xl hover:bg-sky-600 hover:text-white transition-all shadow-lg active:scale-95"
                          title="Dupliquer"
                       >
                          <Copy size={16} />
                       </button>
                     <button 
                        onClick={() => handleDelete(invoice.id)}
                        className="p-3 bg-red-50 dark:bg-red-950/20 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-lg shadow-red-500/10"
                     >
                        <Trash2 size={16} />
                     </button>
                  </div>
              </motion.div>
            ))}
          </div>
        )
      ) : (
          <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-[3rem]">
            <FileText size={64} className="text-slate-100 dark:text-slate-800 mb-6" />
            <h3 className="text-2xl font-black text-slate-300 dark:text-slate-700">Aucun document trouvé</h3>
          </div>
          )}

      <Modal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        title="Enregistrer un paiement"
        description={`Document #${selectedInvoice?.number}`}
      >
        <div className="space-y-6">
          <div className="p-4 bg-sky-50 dark:bg-sky-900/20 rounded-2xl border border-sky-100 dark:border-sky-800">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-sky-600">Reste à payer</span>
              <span className="font-black text-sky-600">
                {selectedInvoice && formatCurrency(selectedInvoice.total_amount - (selectedInvoice.amount_paid || 0), selectedInvoice.currency)}
              </span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-sky-500 h-full transition-all duration-500" 
                style={{ width: `${selectedInvoice ? ((selectedInvoice.amount_paid || 0) / selectedInvoice.total_amount) * 100 : 0}%` }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Montant du paiement</label>
            <div className="relative">
              <input 
                type="number" 
                step="0.01"
                className="w-full px-4 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-sky-600 rounded-2xl transition-all outline-none font-black text-lg"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(Number(e.target.value))}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 font-black text-slate-400">
                {selectedInvoice?.currency}
              </span>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button 
              onClick={() => setPaymentModalOpen(false)}
              className="flex-1 px-6 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-black rounded-2xl hover:bg-slate-200 transition-all text-[10px] uppercase tracking-widest"
            >
              Annuler
            </button>
                <button 
                  onClick={handlePayment}
                  disabled={isPaying || paymentAmount <= 0}
                  className="flex-1 px-6 py-4 bg-sky-600 text-slate-950 font-black rounded-2xl hover:bg-sky-500 transition-all shadow-xl shadow-sky-600/20 text-[10px] uppercase tracking-widest flex items-center justify-center gap-2"
                >
                  {isPaying ? <Loader2 className="animate-spin" size={16} /> : <CheckCircle2 size={16} />}
                  Confirmer
                </button>

          </div>
        </div>
      </Modal>
    </div>
  )
}
