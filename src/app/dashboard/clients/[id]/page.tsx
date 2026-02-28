'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { 
  Mail, Phone, MapPin, Building, Globe, StickyNote, 
  History, FileText, CheckSquare, Plus, ArrowLeft, 
  MessageSquare, Calendar, Loader2, Send, Trash2,
  Clock, CheckCircle2, AlertCircle, TrendingUp, DollarSign
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useProfile } from '@/components/ProfileProvider'
import { useToast } from '@/components/ui/Toast'
import { cn, formatCurrency } from '@/lib/utils'

type Tab = 'history' | 'invoices' | 'quotes' | 'tasks' | 'notes'

export default function ClientDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const { activeCompanyId, profile } = useProfile()
  const { toast } = useToast()
  const supabase = createClient()

  const currency = profile?.currency || 'XOF'

  const [client, setClient] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<Tab>('history')
  
  const [interactions, setInteractions] = useState<any[]>([])
  const [invoices, setInvoices] = useState<any[]>([])
  const [quotes, setQuotes] = useState<any[]>([])
  const [tasks, setTasks] = useState<any[]>([])
  
  const [newInteraction, setNewInteraction] = useState('')
  const [isSubmittingInteraction, setIsSubmittingInteraction] = useState(false)
  
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false)
  const [newTask, setNewTask] = useState({ title: '', due_date: '', priority: 'medium' })

  useEffect(() => {
    if (activeCompanyId && id) {
      fetchClientData()
    }
  }, [activeCompanyId, id])

  const fetchClientData = async () => {
    setLoading(true)
    
    // Fetch Client Info
    const { data: clientData, error: clientError } = await supabase
      .from('clients')
      .select('*')
      .eq('id', id)
      .single()

    if (clientError) {
      toast('Erreur lors du chargement du client', 'error')
      router.push('/dashboard/clients')
      return
    }
    setClient(clientData)

    // Fetch History (Interactions)
    const { data: interactionData } = await supabase
      .from('interactions')
      .select('*')
      .eq('client_id', id)
      .order('created_at', { ascending: false })
    setInteractions(interactionData || [])

    // Fetch Invoices (real ones)
    const { data: invoiceData } = await supabase
      .from('invoices')
      .select('*')
      .eq('client_id', id)
      .eq('type', 'invoice')
      .order('issue_date', { ascending: false })
    setInvoices(invoiceData || [])

    // Fetch Quotes (from invoices table with type='quote')
    const { data: quoteInvoices } = await supabase
      .from('invoices')
      .select('*')
      .eq('client_id', id)
      .eq('type', 'quote')
      .order('created_at', { ascending: false })

    setQuotes(quoteInvoices || [])

    // Fetch Tasks
    const { data: taskData } = await supabase
      .from('tasks')
      .select('*')
      .eq('client_id', id)
      .order('due_date', { ascending: true })
    setTasks(taskData || [])

    setLoading(false)
  }

  const handleAddInteraction = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newInteraction.trim() || !activeCompanyId) return
    
    setIsSubmittingInteraction(true)
    const { data, error } = await supabase
      .from('interactions')
      .insert([{
        user_id: activeCompanyId,
        client_id: id,
        type: 'note',
        content: newInteraction
      }])
      .select()

    if (!error) {
      setInteractions([data[0], ...interactions])
      setNewInteraction('')
      toast('Note ajoutée au journal')
    }
    setIsSubmittingInteraction(false)
  }

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTask.title || !activeCompanyId) return

    const { data, error } = await supabase
      .from('tasks')
      .insert([{
        ...newTask,
        user_id: activeCompanyId,
        client_id: id
      }])
      .select()

    if (!error) {
      setTasks([...tasks, data[0]])
      setIsTaskModalOpen(false)
      setNewTask({ title: '', due_date: '', priority: 'medium' })
      toast('Tâche créée avec succès')
    }
  }

  const toggleTaskStatus = async (taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'pending' ? 'completed' : 'pending'
    const { error } = await supabase
      .from('tasks')
      .update({ status: newStatus })
      .eq('id', taskId)

    if (!error) {
      setTasks(tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t))
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-64 gap-6">
        <div className="w-16 h-16 border-4 border-slate-200 dark:border-slate-800 border-t-sky-600 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Initialisation du profil CRM...</p>
      </div>
    )
  }

  const stats = {
    totalBilled: invoices.reduce((acc, inv) => acc + Number(inv.total_amount), 0),
    paidInvoices: invoices.filter(inv => inv.status === 'paid').length,
    pendingAmount: invoices.filter(inv => inv.status !== 'paid').reduce((acc, inv) => acc + Number(inv.total_amount), 0),
    activeQuotes: quotes.filter(q => q.status !== 'accepted' && q.status !== 'rejected').length
  }

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-24">
      {/* Header & Back Button */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => router.push('/dashboard/clients')}
            className="w-12 h-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-center text-slate-400 hover:text-sky-600 hover:border-sky-600 transition-all shadow-sm"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-4xl font-black tracking-tight">{client.name}</h1>
              {client.status === 'Actif' && (
                <span className="px-3 py-1 bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600 text-[10px] font-black uppercase tracking-widest rounded-full">Actif</span>
              )}
            </div>
            <p className="text-slate-500 font-medium flex items-center gap-2">
              <Building size={16} />
              {client.company_name || 'Client Individuel'}
            </p>
          </div>
        </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => router.push(`/dashboard/invoices/new?type=invoice&clientId=${id}`)}
              className="px-6 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold rounded-xl hover:opacity-90 transition-all text-sm flex items-center gap-2 shadow-xl"
            >
              <Plus size={18} />
              Nouvelle Facture
            </button>
          </div>

      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
      { label: 'Total Facturé', value: formatCurrency(stats.totalBilled, currency), icon: TrendingUp, color: 'text-sky-600', bg: 'bg-sky-50 dark:bg-sky-950/30' },
      { label: 'Factures Payées', value: stats.paidInvoices, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
      { label: 'En attente', value: formatCurrency(stats.pendingAmount, currency), icon: DollarSign, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-950/30' },
      { label: 'Devis Actifs', value: stats.activeQuotes, icon: FileText, color: 'text-violet-600', bg: 'bg-violet-50 dark:bg-violet-950/30' },

        ].map((stat, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm">
            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-4", stat.bg, stat.color)}>
              <stat.icon size={24} />
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">{stat.label}</p>
            <p className="text-2xl font-black">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left Column: Client Profile */}
        <div className="lg:col-span-1 space-y-8">
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-8 space-y-8 shadow-sm">
            <h3 className="text-xl font-bold flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400">
                <Building size={20} />
              </div>
              Informations
            </h3>
            
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-sky-600 shadow-inner">
                  <Mail size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Email Professionnel</p>
                  <p className="font-bold text-slate-900 dark:text-white truncate">{client.email || 'N/A'}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-sky-600 shadow-inner">
                  <Phone size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Téléphone</p>
                  <p className="font-bold text-slate-900 dark:text-white">{client.phone || 'N/A'}</p>
                </div>
              </div>

              {client.website && (
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-sky-600 shadow-inner">
                    <Globe size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Site Web</p>
                    <a href={client.website} target="_blank" className="font-bold text-sky-600 hover:underline">{client.website.replace('https://', '').replace('http://', '')}</a>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-sky-600 shadow-inner shrink-0">
                  <MapPin size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Adresse</p>
                  <p className="font-bold text-slate-900 dark:text-white leading-relaxed">{client.address || 'Non renseignée'}</p>
                </div>
              </div>
            </div>

            {client.notes && (
              <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-2">
                  <StickyNote size={14} />
                  Notes Internes
                </p>
                <div className="p-4 bg-amber-50 dark:bg-amber-950/20 rounded-2xl text-sm font-medium text-amber-900 dark:text-amber-200 italic border border-amber-100 dark:border-amber-900/30">
                  {client.notes}
                </div>
              </div>
            )}
          </section>

          {/* Pending Tasks Quick List */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-8 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400">
                  <CheckSquare size={20} />
                </div>
                Tâches
              </h3>
              <button 
                onClick={() => setActiveTab('tasks')}
                className="text-sky-600 font-bold text-xs uppercase tracking-widest hover:underline"
              >
                Tout voir
              </button>
            </div>

            <div className="space-y-4">
              {tasks.filter(t => t.status === 'pending').slice(0, 3).map((task) => (
                <div key={task.id} className="flex items-start gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-transparent hover:border-slate-200 transition-all">
                  <button 
                    onClick={() => toggleTaskStatus(task.id, task.status)}
                    className="mt-1 w-5 h-5 rounded-md border-2 border-slate-300 dark:border-slate-700 flex items-center justify-center text-sky-600 hover:border-sky-600 transition-all"
                  >
                    {task.status === 'completed' && <CheckCircle2 size={12} />}
                  </button>
                  <div className="flex-1">
                    <p className="font-bold text-sm leading-tight mb-1">{task.title}</p>
                    {task.due_date && (
                      <p className="text-[10px] font-medium text-slate-400 flex items-center gap-1">
                        <Calendar size={10} />
                        {new Date(task.due_date).toLocaleDateString('fr-FR')}
                      </p>
                    )}
                  </div>
                </div>
              ))}
              {tasks.filter(t => t.status === 'pending').length === 0 && (
                <p className="text-center py-6 text-slate-400 text-sm italic">Aucune tâche en cours</p>
              )}
            </div>
          </section>
        </div>

        {/* Right Column: CRM Timeline & Tabs */}
        <div className="lg:col-span-2 space-y-8">
          {/* Tabs Navigation */}
          <div className="flex bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2 rounded-[2rem] shadow-sm">
            {[
              { id: 'history', label: 'Historique', icon: History },
              { id: 'invoices', label: 'Factures', icon: DollarSign },
              { id: 'quotes', label: 'Devis', icon: FileText },
              { id: 'tasks', label: 'Tâches', icon: CheckSquare },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2 py-4 px-2 rounded-2xl font-bold text-xs uppercase tracking-widest transition-all",
                  activeTab === tab.id 
                    ? "bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-lg" 
                    : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"
                )}
              >
                <tab.icon size={16} />
                <span className="hidden md:inline">{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[3rem] p-10 shadow-sm min-h-[600px]">
            {activeTab === 'history' && (
              <div className="space-y-10">
                {/* Interaction Form */}
                <form onSubmit={handleAddInteraction} className="relative group">
                  <div className="absolute left-6 top-6 text-slate-400">
                    <MessageSquare size={20} />
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Ajouter une note de suivi ou un commentaire sur ce client..."
                    className="w-full pl-16 pr-24 py-6 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-sky-600 rounded-3xl transition-all outline-none font-medium resize-none shadow-inner"
                    value={newInteraction}
                    onChange={(e) => setNewInteraction(e.target.value)}
                  />
                  <button
                    disabled={isSubmittingInteraction || !newInteraction.trim()}
                    className="absolute right-4 bottom-4 w-12 h-12 bg-sky-600 text-slate-950 rounded-2xl flex items-center justify-center hover:bg-sky-500 transition-all shadow-lg shadow-sky-600/20 disabled:opacity-50"
                  >
                    {isSubmittingInteraction ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                  </button>
                </form>

                <div className="space-y-8 relative before:absolute before:left-6 before:top-2 before:bottom-0 before:w-0.5 before:bg-slate-100 dark:before:bg-slate-800">
                  {interactions.map((interaction) => (
                    <div key={interaction.id} className="relative pl-16">
                      <div className="absolute left-4 top-1 w-4 h-4 rounded-full bg-sky-600 border-4 border-white dark:border-slate-900 z-10 shadow-sm"></div>
                      <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-3xl border border-transparent hover:border-slate-200 dark:hover:border-slate-800 transition-all">
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-sky-600">Note de suivi</span>
                          <span className="text-[10px] font-bold text-slate-400">{new Date(interaction.created_at).toLocaleString('fr-FR')}</span>
                        </div>
                        <p className="text-slate-700 dark:text-slate-300 font-medium leading-relaxed">{interaction.content}</p>
                      </div>
                    </div>
                  ))}
                  {interactions.length === 0 && (
                    <div className="text-center py-20 opacity-30">
                      <History size={64} className="mx-auto mb-4" />
                      <p className="font-bold">Aucun historique pour le moment</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'invoices' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-2xl font-black">Toutes les factures</h3>
                  <button 
                    onClick={() => router.push(`/dashboard/invoices/new?clientId=${id}`)}
                    className="p-3 bg-sky-600 text-slate-950 rounded-xl hover:bg-sky-500 transition-all"
                  >
                    <Plus size={20} />
                  </button>
                </div>
                {invoices.length > 0 ? (
                  <div className="space-y-4">
                    {invoices.map((invoice) => (
                      <div key={invoice.id} className="p-6 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-3xl flex items-center justify-between hover:border-sky-600 transition-all group">
                        <div className="flex items-center gap-6">
                          <div className="w-14 h-14 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-sky-600 transition-all shadow-sm">
                            <FileText size={24} />
                          </div>
                          <div>
                            <p className="font-black text-lg">Facture #{invoice.number}</p>
                            <p className="text-xs font-bold text-slate-400">Émise le {new Date(invoice.issue_date).toLocaleDateString('fr-FR')}</p>
                          </div>
                        </div>
                          <div className="text-right">
                            <p className="text-xl font-black mb-1">{formatCurrency(invoice.total_amount, currency)}</p>
                            <span className={cn(

                            "px-3 py-1 text-[9px] font-black uppercase tracking-widest rounded-lg",
                            invoice.status === 'paid' ? "bg-emerald-100 text-emerald-600" : "bg-amber-100 text-amber-600"
                          )}>
                            {invoice.status === 'paid' ? 'Payée' : 'En attente'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-20 opacity-30">
                    <DollarSign size={64} className="mx-auto mb-4" />
                    <p className="font-bold">Aucune facture enregistrée</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'quotes' && (
              <div className="space-y-6">
                 <div className="flex justify-between items-center mb-4">
                  <h3 className="text-2xl font-black">Tous les devis</h3>
                  <button 
                    onClick={() => router.push(`/dashboard/invoices/new?type=quote&clientId=${id}`)}
                    className="p-3 bg-sky-600 text-slate-950 rounded-xl hover:bg-sky-500 transition-all"
                  >
                    <Plus size={20} />
                  </button>
                </div>
                {quotes.length > 0 ? (
                  <div className="space-y-4">
                    {quotes.map((quote) => (
                      <div key={quote.id} className="p-6 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-3xl flex items-center justify-between hover:border-sky-600 transition-all group">
                        <div className="flex items-center gap-6">
                          <div className="w-14 h-14 bg-white dark:bg-slate-900 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-violet-600 transition-all shadow-sm">
                            <FileText size={24} />
                          </div>
                            <div>
                              <p className="font-black text-lg">#{quote.number}</p>
                              <p className="text-xs font-bold text-slate-400">Généré le {new Date(quote.created_at).toLocaleDateString('fr-FR')}</p>
                            </div>
                        </div>
                          <div className="text-right">
                            <p className="text-xl font-black mb-1">{formatCurrency(quote.deal_value || quote.budget || 0, currency)}</p>
                            <span className={cn(
                              "px-3 py-1 text-[9px] font-black uppercase tracking-widest rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300"
                            )}>
                              {quote.status || 'Brouillon'}
                            </span>
                          </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-20 opacity-30">
                    <FileText size={64} className="mx-auto mb-4" />
                    <p className="font-bold">Aucun devis généré</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'tasks' && (
              <div className="space-y-8">
                <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-black">Tâches CRM</h3>
                  <button 
                    onClick={() => setIsTaskModalOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 text-slate-950 font-bold rounded-xl hover:bg-sky-500 transition-all text-xs"
                  >
                    <Plus size={16} />
                    Nouvelle Tâche
                  </button>
                </div>

                <div className="space-y-4">
                  {tasks.map((task) => (
                    <div 
                      key={task.id} 
                      className={cn(
                        "p-6 border rounded-3xl flex items-center justify-between transition-all",
                        task.status === 'completed' 
                          ? "bg-emerald-50/30 dark:bg-emerald-950/10 border-emerald-100 dark:border-emerald-900/30 opacity-60" 
                          : "bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800"
                      )}
                    >
                      <div className="flex items-center gap-6">
                        <button 
                          onClick={() => toggleTaskStatus(task.id, task.status)}
                          className={cn(
                            "w-8 h-8 rounded-xl border-2 flex items-center justify-center transition-all",
                            task.status === 'completed' 
                              ? "bg-emerald-600 border-emerald-600 text-white" 
                              : "border-slate-300 dark:border-slate-700 text-transparent hover:border-sky-600"
                          )}
                        >
                          <CheckCircle2 size={16} />
                        </button>
                        <div>
                          <p className={cn("font-black text-lg", task.status === 'completed' && "line-through text-slate-400")}>{task.title}</p>
                          <div className="flex items-center gap-4 mt-1">
                            {task.due_date && (
                              <p className="text-xs font-bold text-slate-400 flex items-center gap-1">
                                <Clock size={12} />
                                {new Date(task.due_date).toLocaleDateString('fr-FR')}
                              </p>
                            )}
                            <span className={cn(
                              "text-[8px] font-black uppercase tracking-widest",
                              task.priority === 'high' ? "text-red-500" : task.priority === 'medium' ? "text-amber-500" : "text-sky-500"
                            )}>
                              Priorité {task.priority}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {tasks.length === 0 && (
                    <div className="text-center py-20 opacity-30">
                      <CheckSquare size={64} className="mx-auto mb-4" />
                      <p className="font-bold">Aucune tâche planifiée</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Task Modal */}
      <AnimatePresence>
        {isTaskModalOpen && (
          <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[2.5rem] p-10 shadow-2xl"
            >
              <h3 className="text-2xl font-black mb-6">Nouvelle Tâche CRM</h3>
              <form onSubmit={handleAddTask} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Titre de la tâche</label>
                  <input 
                    required
                    type="text" 
                    placeholder="Ex: Rappeler pour validation devis..."
                    className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-sky-600 rounded-2xl transition-all outline-none font-bold"
                    value={newTask.title}
                    onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Échéance</label>
                    <input 
                      type="date" 
                      className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-sky-600 rounded-2xl transition-all outline-none font-bold"
                      value={newTask.due_date}
                      onChange={(e) => setNewTask({...newTask, due_date: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Priorité</label>
                    <select 
                      className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-sky-600 rounded-2xl transition-all outline-none font-bold appearance-none"
                      value={newTask.priority}
                      onChange={(e) => setNewTask({...newTask, priority: e.target.value})}
                    >
                      <option value="low">Basse</option>
                      <option value="medium">Moyenne</option>
                      <option value="high">Haute</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-4 pt-4">
                  <button 
                    type="button"
                    onClick={() => setIsTaskModalOpen(false)}
                    className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-2xl hover:bg-slate-200 transition-all uppercase tracking-widest text-xs"
                  >
                    Annuler
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-4 bg-sky-600 text-slate-950 font-bold rounded-2xl hover:bg-sky-500 transition-all shadow-xl shadow-sky-600/20 uppercase tracking-widest text-xs"
                  >
                    Créer la tâche
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
