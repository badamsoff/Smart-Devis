'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Plus, Trash2, Save, Download, Send, ArrowLeft, Loader2, Sparkles, X, CheckCircle2, PenTool, UserPlus, Wand2, Calendar, Hash, CreditCard, FileText, Briefcase, Info, DollarSign } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import SignatureCanvas from 'react-signature-canvas'
import { motion, AnimatePresence } from 'framer-motion'
import { useProfile } from './ProfileProvider'

import { Modal } from './ui/Modal'
import { useToast } from './ui/Toast'
import { formatCurrency, getCurrencySymbol, cn } from '@/lib/utils'

const PDFDownloadLink = dynamic(
  () => import('@react-pdf/renderer').then((mod) => mod.PDFDownloadLink),
  { ssr: false }
)
import { InvoicePDF } from './InvoicePDF'

interface InvoiceItem {
  id: string
  description: string
  quantity: number
  unit_price: number
  amount: number
}

interface InvoiceEditorProps {
  initialData?: any
  clients: any[]
  initialPrompt?: string
  type?: 'invoice' | 'quote'
}

export function InvoiceEditor({ initialData, clients, initialPrompt, type }: InvoiceEditorProps) {
  const { toast } = useToast()
  const [invoice, setInvoice] = useState({
    number: initialData?.number || `${(initialData?.type || type) === 'quote' ? 'DEV' : 'FAC'}-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    client_id: initialData?.client_id || '',
    issue_date: initialData?.issue_date || new Date().toISOString().split('T')[0],
    due_date: initialData?.due_date || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    notes: initialData?.notes || '',
    payment_terms: initialData?.payment_terms || '',
    tax_rate: initialData?.tax_rate !== undefined ? initialData.tax_rate : 18, 
    status: initialData?.status || 'draft',
    currency: initialData?.currency || 'XOF',
    type: initialData?.type || type || 'invoice',
    signature: initialData?.signature || ''
  })

  const [items, setItems] = useState<InvoiceItem[]>(
    initialData?.invoice_items || [
      { id: Math.random().toString(), description: '', quantity: 1, unit_price: 0, amount: 0 }
    ]
  )

  const { profile, activeCompanyId } = useProfile()
  const [saving, setSaving] = useState(false)
  const [sending, setSending] = useState(false)
  const [aiExpressPrompt, setAIExpressPrompt] = useState(initialPrompt || '')
  const [aiExpressLoading, setAIExpressLoading] = useState(false)
  const [isQuickClientModalOpen, setIsQuickClientModalOpen] = useState(false)
  const [newQuickClient, setNewQuickClient] = useState({ name: '', email: '', phone: '' })
  const [localClients, setLocalClients] = useState(clients)
  const sigPad = useRef<any>(null)

  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    setLocalClients(clients)
  }, [clients])

  useEffect(() => {
    // Update number prefix when type changes
    if (!initialData) {
      setInvoice(prev => ({
        ...prev,
        number: `${prev.type === 'quote' ? 'DEV' : 'FAC'}-${new Date().getFullYear()}-${prev.number.split('-').pop()}`
      }))
    }
  }, [invoice.type, initialData])

  const handleQuickAddClient = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!activeCompanyId) {
      toast('Veuillez vous connecter.', 'error')
      return
    }

    try {
      const { data, error } = await supabase
        .from('clients')
        .insert([{ ...newQuickClient, user_id: activeCompanyId }])
        .select()
        .single()

      if (error) {
        toast('Erreur lors de la création du client : ' + error.message, 'error')
        return
      }

      if (data) {
        setLocalClients([data, ...localClients])
        setInvoice({ ...invoice, client_id: data.id })
        setIsQuickClientModalOpen(false)
        setNewQuickClient({ name: '', email: '', phone: '' })
        toast('Client ajouté !')
      }
    } catch (error) {
      console.error(error)
      toast('Une erreur inattendue est survenue.', 'error')
    }
  }

  useEffect(() => {
    if (profile && !initialData) {
      setInvoice(prev => ({
        ...prev,
        currency: profile.currency || 'XOF',
        tax_rate: profile.default_vat !== undefined ? profile.default_vat : 18
      }))
    }
  }, [profile, initialData])

  useEffect(() => {
    if (initialPrompt && !initialData) {
      handleAIExpress(initialPrompt)
    }
  }, [initialPrompt, initialData])

  const handleAIExpress = async (promptToUse?: string) => {
    const prompt = typeof promptToUse === 'string' ? promptToUse : aiExpressPrompt
    if (!prompt) return

    // Restriction Pro pour l'IA
    if (profile?.subscription_status !== 'pro') {
      toast('La génération IA est réservée aux membres Pro. Passez au Plan Pro pour débloquer cette fonctionnalité !', 'warning')
      return
    }

    setAIExpressLoading(true)
    
    try {
      const res = await fetch('/api/generate-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          raw_prompt: prompt,
          currency: invoice.currency,
          type: invoice.type
        })
      })
      
      const data = await res.json()
      
      if (data && !data.error) {
        if (data.line_items && Array.isArray(data.line_items)) {
          const generatedItems = data.line_items.map((item: any) => ({
            id: Math.random().toString(),
            description: item.description,
            quantity: item.quantity || 1,
            unit_price: item.unit_price || 0,
            amount: (item.quantity || 1) * (item.unit_price || 0)
          }))
          setItems(generatedItems)
        }

        setInvoice(prev => ({
          ...prev,
          notes: (data.introduction || "") + "\n\n" + (data.planning || "") + "\n\n" + (data.conditions || "") + "\n\n" + (data.africanContext || ""),
          currency: data.currency || prev.currency
        }))
        
        setAIExpressPrompt('')
        toast('Contenu généré par l\'IA !')
      }
    } catch (error) {
      console.error(error)
      toast('Erreur lors de la génération IA.', 'error')
    } finally {
      setAIExpressLoading(false)
    }
  }

  const subtotal = items.reduce((sum, item) => sum + item.amount, 0)
  const taxAmount = (subtotal * invoice.tax_rate) / 100
  const total = subtotal + taxAmount

  const handleSend = async () => {
    if (!initialData?.id) {
      toast('Veuillez d\'abord enregistrer le document.', 'warning')
      return
    }
    setSending(true)
    const selectedClient = localClients.find(c => c.id === invoice.client_id)
    
    try {
      const res = await fetch('/api/send-invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invoiceId: initialData.id,
          clientEmail: selectedClient?.email,
          clientName: selectedClient?.name,
          invoiceNumber: invoice.number,
          total: total,
          currency: getCurrencySymbol(invoice.currency)
        })
      })
      
      const data = await res.json()
      if (res.ok) {
        toast('Document envoyé avec succès !')
      } else {
        if (data.isSandbox) {
          toast('Restriction Resend : En mode test, vous ne pouvez envoyer des emails qu\'à votre propre adresse. Pour envoyer à des clients, vous devez valider votre domaine sur resend.com.', 'warning')
        } else {
          toast('Erreur lors de l\'envoi : ' + (data.error || 'Erreur inconnue'), 'error')
        }
      }
    } catch (error) {
      console.error(error)
      toast('Erreur de connexion lors de l\'envoi.', 'error')
    } finally {
      setSending(false)
    }
  }

  const handleAddItem = () => {
    setItems([...items, { id: Math.random().toString(), description: '', quantity: 1, unit_price: 0, amount: 0 }])
  }

  const handleRemoveItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id))
    }
  }

  const handleItemChange = (id: string, field: string, value: any) => {
    const updatedItems = items.map(item => {
      if (item.id === id) {
        const newItem = { ...item, [field]: value }
        if (field === 'quantity' || field === 'unit_price') {
          newItem.amount = newItem.quantity * newItem.unit_price
        }
        return newItem
      }
      return item
    })
    setItems(updatedItems)
  }

  const handleSave = async () => {
    if (!activeCompanyId) {
      toast('Veuillez vous connecter.', 'error')
      return
    }
    setSaving(true)

    let finalSignature = invoice.signature
    if (sigPad.current && !sigPad.current.isEmpty()) {
      try {
        finalSignature = sigPad.current.getTrimmedCanvas().toDataURL('image/png')
      } catch (e) {
        console.error("Signature capture error:", e)
      }
    }

    const invoiceData = {
      ...invoice,
      signature: finalSignature,
      user_id: activeCompanyId,
      subtotal,
      tax_amount: taxAmount,
      total_amount: total,
    }

    let invoiceId = initialData?.id

    try {
      if (invoiceId) {
        const { error } = await supabase.from('invoices').update(invoiceData).eq('id', invoiceId)
        if (error) throw error
        await supabase.from('invoice_items').delete().eq('invoice_id', invoiceId)
      } else {
        const { data, error } = await supabase.from('invoices').insert([invoiceData]).select().single()
        if (error) throw error
        invoiceId = data.id
      }

      const itemsToInsert = items.map(item => ({
        invoice_id: invoiceId,
        description: item.description,
        quantity: item.quantity,
        unit_price: item.unit_price,
        amount: item.amount
      }))

      const { error: itemsError } = await supabase.from('invoice_items').insert(itemsToInsert)
      if (itemsError) throw itemsError
      
      toast('Document enregistré !')
      router.push('/dashboard/invoices')
      router.refresh()
    } catch (error: any) {
      console.error(error)
      toast('Erreur lors de l\'enregistrement : ' + error.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto pb-48 px-4 md:px-0">
      {/* AI Express Bar */}
      <motion.div 
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mb-8 p-4 bg-slate-900 dark:bg-slate-800 rounded-2xl shadow-lg text-white relative overflow-hidden group border border-white/5"
      >
        <div className="relative z-10 flex flex-col md:flex-row gap-4 items-center">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-sky-500/20 flex items-center justify-center text-sky-400">
              <Sparkles size={16} />
            </div>
            <p className="text-xs font-bold uppercase tracking-widest whitespace-nowrap">Générateur IA</p>
          </div>
          <div className="flex-1 w-full flex flex-col md:flex-row gap-2 bg-white/5 p-1 rounded-xl border border-white/10">
            <input 
              value={aiExpressPrompt}
              onChange={(e) => setAIExpressPrompt(e.target.value)}
              placeholder="Décrivez votre projet en une phrase..."
              className="flex-1 bg-transparent text-white placeholder:text-slate-500 outline-none px-3 py-2 text-xs font-medium"
            />
            <button 
              onClick={() => handleAIExpress()}
              disabled={aiExpressLoading || !aiExpressPrompt}
              className="px-6 py-2 bg-sky-600 text-slate-950 font-bold rounded-lg hover:bg-sky-500 transition-all shadow-md active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 text-[10px] uppercase tracking-widest"
            >
              {aiExpressLoading ? <Loader2 className="animate-spin" size={12} /> : <Sparkles size={12} />}
              Générer
            </button>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm">
             <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <h1 className="text-xl font-bold tracking-tight flex items-center gap-3 capitalize">
                  {invoice.type === 'quote' ? 'Devis' : 'Facture'}
                  <span className="text-slate-300 font-light">|</span>
                  <span className="text-sky-600">#{invoice.number}</span>
                </h1>
                {!type && (
                  <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                    {['quote', 'invoice'].map((t) => (
                      <button
                        key={t}
                        onClick={() => setInvoice({...invoice, type: t as any})}
                        className={cn(
                          "px-4 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-widest transition-all",
                          invoice.type === t ? "bg-white dark:bg-slate-700 text-sky-600 shadow-sm scale-105" : "text-slate-400"
                        )}
                      >
                        {t === 'quote' ? 'Devis' : 'Facture'}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/50 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-800">
                    <Hash size={12} className="text-slate-400" />
                    <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">N°</span>
                    <input 
                      className="bg-transparent text-sm font-bold text-slate-900 dark:text-white outline-none w-24 text-right"
                      value={invoice.number}
                      onChange={(e) => setInvoice({...invoice, number: e.target.value})}
                    />
                </div>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[9px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                        <UserPlus size={12} /> Client
                      </label>
                      <button 
                        type="button"
                        onClick={() => setIsQuickClientModalOpen(true)}
                        className="text-[9px] font-bold text-sky-600 uppercase tracking-widest hover:underline flex items-center gap-1"
                      >
                        <Plus size={10} /> Nouveau
                      </button>
                    </div>
                    <select 
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-sky-600 rounded-xl outline-none font-bold transition-all text-xs"
                      value={invoice.client_id}
                      onChange={(e) => setInvoice({...invoice, client_id: e.target.value})}
                    >
                      <option value="">Sélectionner un client</option>
                      {localClients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>


                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[9px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                      <Calendar size={12} /> Émission
                    </label>
                    <input 
                      type="date"
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-sky-600 rounded-xl outline-none font-bold transition-all text-xs"
                      value={invoice.issue_date}
                      onChange={(e) => setInvoice({...invoice, issue_date: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                      <Calendar size={12} /> Échéance
                    </label>
                    <input 
                      type="date"
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-sky-600 rounded-xl outline-none font-bold transition-all text-xs"
                      value={invoice.due_date}
                      onChange={(e) => setInvoice({...invoice, due_date: e.target.value})}
                    />
                  </div>
                </div>
             </div>
          </section>

          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm">
             <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold">Prestations</h2>
                <button 
                  onClick={handleAddItem}
                  className="flex items-center gap-2 px-3 py-1.5 bg-slate-950 dark:bg-white text-white dark:text-slate-950 rounded-lg font-bold text-[9px] uppercase tracking-widest hover:opacity-90 transition-all shadow-md"
                >
                  <Plus size={12} />
                  Ajouter
                </button>
             </div>

             <div className="space-y-3">
                <div className="hidden md:flex gap-3 px-2 py-1 text-[9px] font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex-[8]">Description</div>
                  <div className="flex-1 text-center">Qté</div>
                  <div className="w-24 text-right">P.U</div>
                  <div className="min-w-[90px] text-right pl-3 ml-2">Total</div>
                </div>
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <motion.div 
                      key={item.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="relative p-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/60 hover:border-sky-600/30 transition-all group"
                    >
                      <div className="flex flex-col md:flex-row gap-2 items-center">
                             <div className="flex-[8] w-full">
                                <input 
                                  placeholder="Désignation..."
                                  className="w-full bg-transparent font-bold text-xs outline-none px-2"
                                  value={item.description}
                                  onChange={(e) => handleItemChange(item.id, 'description', e.target.value)}
                                />
                             </div>
                             <div className="flex flex-1 w-full gap-2 items-center justify-end shrink-0">
                                <div className="flex items-center bg-white dark:bg-slate-900 rounded-lg px-2 py-1 border border-slate-100 dark:border-slate-800 shrink-0 shadow-sm">
                                   <input 
                                     type="number"
                                     placeholder="Qté"
                                     className="w-6 bg-transparent text-center font-bold outline-none text-[10px]"
                                     value={item.quantity}
                                     onChange={(e) => handleItemChange(item.id, 'quantity', Number(e.target.value))}
                                   />
                                </div>
                                <div className="flex items-center bg-white dark:bg-slate-900 rounded-lg px-2 py-1 border border-slate-100 dark:border-slate-800 w-24 shadow-sm">
                                   <input 
                                     type="number"
                                     placeholder="P.U"
                                     className="w-full bg-transparent text-right font-bold outline-none text-[10px]"
                                     value={item.unit_price}
                                     onChange={(e) => handleItemChange(item.id, 'unit_price', Number(e.target.value))}
                                   />
                                </div>
                                 <div className="text-right min-w-[90px] flex flex-col justify-center border-l border-slate-100 dark:border-slate-800 pl-3 ml-2">
                                    <span className="text-xs font-bold text-slate-900 dark:text-white leading-none tracking-tight">{formatCurrency(item.amount, invoice.currency)}</span>
                                 </div>
                             </div>
                      </div>
                      <button 
                        onClick={() => handleRemoveItem(item.id)}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full flex items-center justify-center text-red-500 shadow-sm opacity-0 group-hover:opacity-100 transition-all hover:scale-110 z-10"
                      >
                        <Trash2 size={10} />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
             </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm space-y-4">
                <div>
                  <h2 className="text-[9px] font-bold uppercase tracking-widest text-slate-500 mb-3 flex items-center gap-2">
                    <FileText size={12} /> Notes & Introduction
                  </h2>
                  <textarea 
                    rows={3}
                    className="w-full bg-slate-50 dark:bg-slate-800 p-3 rounded-xl outline-none font-medium text-[10px] resize-none border-2 border-transparent focus:border-sky-600 transition-all"
                    placeholder="Description..."
                    value={invoice.notes}
                    onChange={(e) => setInvoice({...invoice, notes: e.target.value})}
                  />
                </div>
                <div>
                  <h2 className="text-[9px] font-bold uppercase tracking-widest text-slate-500 mb-3 flex items-center gap-2">
                    <CreditCard size={12} /> Conditions
                  </h2>
                  <textarea 
                    rows={2}
                    className="w-full bg-slate-50 dark:bg-slate-800 p-3 rounded-xl outline-none font-medium text-[10px] resize-none border-2 border-transparent focus:border-sky-600 transition-all"
                    placeholder="Délais..."
                    value={invoice.payment_terms}
                    onChange={(e) => setInvoice({...invoice, payment_terms: e.target.value})}
                  />
                </div>
             </section>
             <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-sm relative overflow-hidden group">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-[9px] font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
                    <PenTool size={12} /> Signature
                  </h2>
                  <button onClick={() => sigPad.current?.clear()} className="text-[8px] font-bold text-red-500 uppercase tracking-widest opacity-0 group-hover:opacity-50 hover:opacity-100 transition-opacity">Effacer</button>
                </div>
               <div className="h-40 bg-slate-50 dark:bg-slate-800/50 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden">
                 {invoice.signature ? (
                   <div className="relative w-full h-full flex items-center justify-center p-2">
                     <img src={invoice.signature} alt="Signature" className="max-h-32 object-contain" />
                     <button 
                        onClick={() => setInvoice({...invoice, signature: ''})}
                        className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-lg shadow-lg hover:bg-red-600 transition-all active:scale-95 z-10"
                     >
                       <Trash2 size={12} />
                     </button>
                   </div>
                 ) : (
                   <SignatureCanvas 
                     ref={sigPad}
                     penColor='black'
                     canvasProps={{ 
                       className: "w-full h-full cursor-crosshair",
                       style: { width: '100%', height: '100%' }
                     }}
                   />
                 )}
               </div>
           </section>
          </div>
        </div>

        <div className="space-y-6">
           <section className="bg-slate-950 dark:bg-slate-900 border border-slate-800 p-6 rounded-[2rem] text-white shadow-xl sticky top-8">
              <h2 className="text-lg font-bold mb-6">Récapitulatif</h2>
              
              <div className="space-y-4 mb-6 border-b border-white/5 pb-6">
                 <div className="flex justify-between items-center text-slate-400 font-bold">
                    <span className="text-[9px] uppercase tracking-widest flex items-center gap-2"><Briefcase size={10} /> Sous-total</span>
                    <span className="text-white text-sm">{formatCurrency(subtotal, invoice.currency)}</span>
                 </div>
                 <div className="flex justify-between items-center text-slate-400 font-bold">
                    <span className="text-[9px] uppercase tracking-widest text-slate-400 flex items-center gap-2"><DollarSign size={10} /> Devise</span>
                    <select 
                      className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 font-bold text-sky-400 outline-none hover:bg-white/10 transition-all text-[10px] cursor-pointer"
                      value={invoice.currency}
                      onChange={(e) => setInvoice({...invoice, currency: e.target.value})}
                    >
                      <option value="XOF">FCFA (XOF)</option>
                      <option value="XAF">FCFA (XAF)</option>
                      <option value="EUR">Euro (EUR)</option>
                      <option value="USD">Dollar (USD)</option>
                    </select>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-slate-400 font-bold text-[9px] uppercase tracking-widest flex items-center gap-2"><Info size={10} /> TVA</span>
                    <div className="flex items-center gap-2">
                      <input 
                        type="number"
                        step="0.1"
                        className="w-12 bg-white/5 border border-white/10 rounded-lg px-2 py-1 font-bold text-sky-400 outline-none text-right text-[10px]"
                        value={invoice.tax_rate}
                        onChange={(e) => setInvoice({...invoice, tax_rate: Number(e.target.value)})}
                      />
                      <span className="text-[9px] font-bold text-slate-500">%</span>
                    </div>
                 </div>
              </div>

              <div className="space-y-1 mb-8">
                 <p className="text-[8px] font-bold uppercase tracking-widest text-slate-500 text-center">Net à Payer</p>
                 <h3 className="text-2xl font-bold tracking-tight text-sky-400 text-center">
                    {formatCurrency(total, invoice.currency)}
                 </h3>
              </div>

              <div className="flex flex-col gap-2">
                <button 
                  onClick={handleSave}
                  disabled={saving}
                  className="w-full py-3.5 bg-sky-600 text-slate-950 font-bold rounded-xl hover:bg-sky-500 transition-all shadow-lg flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50 text-sm"
                >
                  {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                  {initialData ? 'Mettre à jour' : 'Enregistrer'}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={handleSend}
                    disabled={sending || !initialData?.id}
                    className="py-3 bg-white/5 text-white font-bold rounded-xl hover:bg-white/10 transition-all border border-white/10 flex items-center justify-center gap-2 text-[9px] uppercase tracking-widest disabled:opacity-20"
                  >
                    {sending ? <Loader2 size={12} className="animate-spin" /> : <Send size={12} />}
                    Envoyer
                  </button>
                  {profile && (
                    <PDFDownloadLink
                      document={<InvoicePDF invoice={{...invoice, invoice_items: items, subtotal, tax_amount: taxAmount, total_amount: total, invoice_number: invoice.number}} profile={profile} client={clients.find(c => c.id === invoice.client_id)} />}
                      fileName={`${invoice.number}.pdf`}
                      className="py-3 bg-white/5 text-white font-bold rounded-xl hover:bg-white/10 transition-all border border-white/10 flex items-center justify-center gap-2 text-[9px] uppercase tracking-widest"
                    >
                      {({ loading }) => (
                        loading ? <Loader2 size={12} className="animate-spin" /> : <><Download size={12} /> PDF</>
                      )}
                    </PDFDownloadLink>
                  )}
                </div>
              </div>
           </section>
        </div>
      </div>

      <AnimatePresence>
        <motion.div 
          initial={{ y: 100, x: "-50%", opacity: 0 }}
          animate={{ y: 0, x: "-50%", opacity: 1 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900/90 dark:bg-slate-800/90 backdrop-blur-2xl border border-white/10 px-6 py-3 rounded-full shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] z-[100] flex items-center gap-8 min-w-max"
        >
          <div className="flex items-center gap-6 border-r border-white/10 pr-8">
             <div className="flex flex-col">
                <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Total</span>
                <span className="text-xl font-bold text-sky-400">{formatCurrency(total, invoice.currency)}</span>
             </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
               onClick={() => router.back()}
               className="w-10 h-10 flex items-center justify-center bg-white/5 text-white rounded-full hover:bg-white/10 transition-all active:scale-90 border border-white/5"
            >
              <ArrowLeft size={18} />
            </button>
            <button 
              onClick={handleSave}
              disabled={saving}
              className="px-8 h-12 bg-sky-600 text-slate-950 font-bold rounded-full hover:bg-sky-500 transition-all flex items-center gap-2 shadow-xl active:scale-95 disabled:opacity-50 text-sm"
            >
              {saving ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle2 size={18} />}
              Terminer
            </button>
          </div>
        </motion.div>
      </AnimatePresence>

      <Modal
        isOpen={isQuickClientModalOpen}
        onClose={() => setIsQuickClientModalOpen(false)}
        title="Nouveau Client"
        description="Ajout rapide."
        size="md"
      >
        <form onSubmit={handleQuickAddClient} className="space-y-3">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Nom / Entreprise</label>
            <input 
              required
              autoFocus
              type="text" 
              className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-sky-600 rounded-xl transition-all outline-none font-bold text-xs"
              value={newQuickClient.name}
              onChange={(e) => setNewQuickClient({...newQuickClient, name: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Email</label>
              <input 
                type="email" 
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-sky-600 rounded-xl transition-all outline-none font-bold text-xs"
                value={newQuickClient.email}
                onChange={(e) => setNewQuickClient({...newQuickClient, email: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-1">Téléphone</label>
              <input 
                type="text" 
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border-2 border-transparent focus:border-sky-600 rounded-xl transition-all outline-none font-bold text-xs"
                value={newQuickClient.phone}
                onChange={(e) => setNewQuickClient({...newQuickClient, phone: e.target.value})}
              />
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button 
              type="button"
              onClick={() => setIsQuickClientModalOpen(false)}
              className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-xl hover:bg-slate-200 transition-all text-[9px] uppercase tracking-widest"
            >
              Annuler
            </button>
            <button 
              type="submit"
              className="flex-1 px-4 py-2.5 bg-sky-600 text-slate-950 font-bold rounded-xl hover:bg-sky-500 transition-all shadow-lg shadow-sky-600/20 text-[9px] uppercase tracking-widest"
            >
              Créer
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
