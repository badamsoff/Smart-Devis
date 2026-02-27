'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { Plus, Search, FileText, Download, MoreVertical, Filter, Calendar, Edit3, Trash2 } from 'lucide-react'
import { formatCurrency, cn } from '@/lib/utils'
import { useToast } from '@/components/ui/Toast'
import { useProfile } from '@/components/ProfileProvider'
import { StatusBadge } from '@/components/StatusBadge'

export default function InvoicesPage() {
  const { activeCompanyId } = useProfile()
  const [invoices, setInvoices] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const supabase = createClient()
  const { toast } = useToast()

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
    <div className="space-y-8">
        <header className="flex flex-col md:flex-row md:justify-between md:items-end gap-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight mb-1">Gestion des Documents</h1>
            <p className="text-slate-500 font-medium text-sm">Consultez, téléchargez et gérez vos factures et devis.</p>
          </div>
          <div className="flex gap-2">
            <Link 
              href="/dashboard/invoices/new?type=quote" 
              className="inline-flex items-center gap-2 px-4 py-2 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold rounded-xl hover:bg-amber-100 dark:hover:bg-amber-500/20 transition-all border border-amber-100 dark:border-amber-500/20 text-[10px] uppercase tracking-widest"
            >
              <Plus size={14} />
              Nouveau Devis
            </Link>
            <Link 
              href="/dashboard/invoices/new?type=invoice" 
              className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 text-slate-950 font-bold rounded-xl hover:bg-sky-500 transition-all shadow-lg shadow-sky-600/20 active:scale-95 text-[10px] uppercase tracking-widest"
            >
              <Plus size={14} />
              Nouvelle Facture
            </Link>
          </div>
        </header>

      <div className="space-y-4">
        <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-slate-800/50 rounded-2xl w-fit">
          <button 
            onClick={() => setTypeFilter('all')}
            className={cn(
              "px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all",
              typeFilter === 'all' ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            )}
          >
            Tous
          </button>
          <button 
            onClick={() => setTypeFilter('invoice')}
            className={cn(
              "px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all",
              typeFilter === 'invoice' ? "bg-white dark:bg-slate-700 text-sky-600 dark:text-sky-400 shadow-sm" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            )}
          >
            Factures
          </button>
          <button 
            onClick={() => setTypeFilter('quote')}
            className={cn(
              "px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all",
              typeFilter === 'quote' ? "bg-white dark:bg-slate-700 text-amber-600 dark:text-amber-400 shadow-sm" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            )}
          >
            Devis
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-3 items-stretch">
          <div className="flex-1 relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Rechercher..."
              className="w-full pl-12 pr-4 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600 transition-all font-medium text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className="px-4 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600 transition-all font-bold text-sm appearance-none min-w-[160px]"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">Tous les statuts</option>
            <option value="paid">Payées</option>
            <option value="sent">Envoyées</option>
            <option value="draft">Brouillons</option>
            <option value="overdue">En retard</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-10 h-10 border-4 border-slate-200 dark:border-slate-800 border-t-sky-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Chargement...</p>
        </div>
      ) : filteredInvoices.length > 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800">
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Numéro</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Client</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Date</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">Statut</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400 text-right">Total</th>
                  <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                  {filteredInvoices.map((invoice) => (
                    <tr key={invoice.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-slate-50 dark:bg-slate-950 rounded-lg flex items-center justify-center text-slate-400 group-hover:text-sky-600 transition-colors">
                            <FileText size={18} />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold text-sm uppercase tracking-tight">#{invoice.number}</span>
                            <span className={cn(
                              "text-[7px] font-bold uppercase tracking-tight px-1.5 py-0.5 rounded-md inline-block w-fit mt-0.5",
                              invoice.type === 'quote' ? "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400" : "bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-400"
                            )}>
                              {invoice.type === 'quote' ? 'Devis' : 'Facture'}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-bold text-xs text-slate-600 dark:text-slate-400">{invoice.clients?.name}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-slate-500 font-medium text-xs">
                          <Calendar size={12} />
                          {new Date(invoice.issue_date).toLocaleDateString('fr-FR')}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={invoice.status} />
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-sm">{formatCurrency(invoice.total_amount, invoice.currency)}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link 
                            href={`/dashboard/invoices/${invoice.id}`}
                            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-sky-50 dark:hover:bg-sky-500/10 hover:text-sky-600 transition-all text-slate-400 active:scale-95 flex items-center justify-center"
                            title="Voir les détails"
                          >
                            <FileText size={16} />
                          </Link>
                          <Link 
                            href={`/dashboard/invoices/new?id=${invoice.id}&type=${invoice.type}`}
                            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-amber-50 dark:hover:bg-amber-500/10 hover:text-amber-500 transition-all text-slate-400 active:scale-95 flex items-center justify-center"
                            title="Modifier"
                          >
                            <Edit3 size={16} />
                          </Link>
                          <button 
                            onClick={() => handleDelete(invoice.id)}
                            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-500 transition-all text-slate-400 active:scale-95 flex items-center justify-center"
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
        <div className="text-center py-20 bg-slate-50 dark:bg-slate-900/50 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
          <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6 text-slate-400">
            <FileText size={32} />
          </div>
          <h3 className="text-xl font-bold mb-2">Aucun document</h3>
          <p className="text-slate-500 font-medium text-sm max-w-xs mx-auto mb-8">Commencez par créer votre premier document professionnel.</p>
          <div className="flex justify-center gap-3">
            <Link 
              href="/dashboard/invoices/new?type=quote" 
              className="inline-flex items-center gap-2 px-6 py-3 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold rounded-xl hover:bg-amber-100 transition-all border border-amber-100 dark:border-amber-500/20 text-[10px] uppercase tracking-widest shadow-sm"
            >
              <Plus size={16} />
              Nouveau Devis
            </Link>
            <Link 
              href="/dashboard/invoices/new?type=invoice" 
              className="inline-flex items-center gap-2 px-6 py-3 bg-sky-600 text-slate-950 font-bold rounded-xl hover:bg-sky-500 transition-all shadow-lg shadow-sky-600/20 text-[10px] uppercase tracking-widest"
            >
              <Plus size={16} />
              Nouvelle Facture
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
