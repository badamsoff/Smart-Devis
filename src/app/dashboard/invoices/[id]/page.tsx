'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { PDFDownloadLink } from '@react-pdf/renderer'
import { InvoicePDF } from '@/components/InvoicePDF'
import { ChevronLeft, Download, Loader2, FileText, CheckCircle2, Clock, Mail, Printer, Edit3, Trash2 } from 'lucide-react'
import Link from 'next/link'

import { formatCurrency, cn } from '@/lib/utils'
import { useToast } from '@/components/ui/Toast'
import { useProfile } from '@/components/ProfileProvider'
import { StatusBadge } from '@/components/StatusBadge'

export default function InvoiceDetailPage() {
  const { id } = useParams()
  const { toast } = useToast()
  const { profile } = useProfile()
  const [invoice, setInvoice] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [isSending, setIsSending] = useState(false)
    const [isGeneratingDeposit, setIsGeneratingDeposit] = useState(false)
    const supabase = createClient()
    const router = useRouter()

    useEffect(() => {
      const fetchData = async () => {
        const { data, error } = await supabase
          .from('invoices')
          .select('*, clients(*), invoice_items(*)')
          .eq('id', id)
          .single()

        if (error) {
          router.push('/dashboard/invoices')
        } else {
          setInvoice(data)
        }
        setLoading(false)
      }

      fetchData()
    }, [id, supabase, router])

    const generateDepositInvoice = async (percentage: number) => {
      if (!invoice || invoice.type !== 'quote') return
      setIsGeneratingDeposit(true)
      
      const depositAmount = (invoice.total_amount * percentage) / 100
      const depositNumber = `FP-${invoice.number}-AC${percentage}`
      
      const newInvoice = {
        ...invoice,
        id: undefined,
        number: depositNumber,
        type: 'invoice',
        status: 'draft',
        total_amount: depositAmount,
        subtotal: (invoice.subtotal * percentage) / 100,
        tax_amount: (invoice.tax_amount * percentage) / 100,
        amount_paid: 0,
        quote_id: invoice.id,
        notes: `Facture d'acompte (${percentage}%) pour le devis #${invoice.number}.\n\n` + (invoice.notes || ''),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
      
      delete newInvoice.id
      delete newInvoice.clients
      delete newInvoice.invoice_items

      const { data: created, error } = await supabase.from('invoices').insert([newInvoice]).select().single()
      
      if (!error && created) {
        // Add a single item for the deposit
        await supabase.from('invoice_items').insert([{
          invoice_id: created.id,
          description: `Acompte de ${percentage}% sur devis #${invoice.number}`,
          quantity: 1,
          unit_price: depositAmount,
          amount: depositAmount
        }])
        
        toast(`Facture d'acompte de ${percentage}% générée !`)
        router.push(`/dashboard/invoices/${created.id}`)
      } else {
        toast('Erreur lors de la génération de l\'acompte', 'error')
      }
      setIsGeneratingDeposit(false)
    }

    const updateStatus = async (status: string) => {
    const { error } = await supabase.from('invoices').update({ status }).eq('id', id)
    if (!error) {
      setInvoice({ ...invoice, status })
      toast(`Statut mis à jour : ${status === 'paid' ? 'Payée' : status === 'sent' ? 'Envoyée' : status === 'overdue' ? 'En retard' : 'Annulée'}`)
    } else {
      toast('Erreur lors de la mise à jour du statut.', 'error')
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <div className="w-12 h-12 border-4 border-slate-200 dark:border-slate-800 border-t-sky-600 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Chargement du document...</p>
      </div>
    )
  }

    if (!invoice) return null
    
    const sendEmail = async () => {
    if (isSending) return
    setIsSending(true)
    try {
      const response = await fetch('/api/send-invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invoiceId: id,
          to: invoice.clients?.email,
          invoiceNumber: invoice.number,
          clientName: invoice.clients?.name,
            amount: formatCurrency(invoice.total_amount, invoice.currency),
            type: invoice.type
          })
        })
      
      const data = await response.json()
      
        if (response.ok) {
          toast('Email envoyé avec succès !')
          updateStatus('sent')
        } else {
          if (data.isSandbox) {
            toast('Restriction Resend : En mode test, vous ne pouvez envoyer des emails qu\'à votre propre adresse. Pour envoyer à des clients, vous devez valider votre domaine sur resend.com.', 'warning')
          } else {
            toast('Erreur lors de l\'envoi de l\'email : ' + (data.error || 'Erreur inconnue'), 'error')
          }
        }
    } catch (error) {
      console.error('Error sending email:', error)
      toast('Une erreur est survenue.', 'error')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="space-y-12 pb-20 print:p-0">
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #invoice-document, #invoice-document * {
            visibility: visible;
          }
          #invoice-document {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 0;
            border: none;
            box-shadow: none;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
      <header className="flex flex-col md:flex-row md:justify-between md:items-center gap-6 no-print">
        <div className="flex items-center gap-4">
          <Link 
            href="/dashboard/invoices"
            className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all shadow-sm"
          >
            <ChevronLeft size={20} />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight">Facture #{invoice.number}</h1>
              <StatusBadge status={invoice.status} />
            </div>
            <p className="text-slate-500 font-medium text-sm">Émis le {new Date(invoice.issue_date).toLocaleDateString('fr-FR')}</p>
          </div>
        </div>
            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={sendEmail}
                disabled={isSending}
                className="px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-bold rounded-xl text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-500/10 transition-all flex items-center gap-2 shadow-sm disabled:opacity-50"
              >
                {isSending ? <Loader2 size={18} className="animate-spin" /> : <Mail size={18} />}
                {isSending ? 'Envoi...' : 'Envoyer'}
              </button>
            <Link
              href={`/dashboard/invoices/new?id=${id}&type=${invoice.type}`}
              className="px-6 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-bold rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-50 transition-all flex items-center gap-2"
            >
              <Edit3 size={18} />
              Modifier
            </Link>
              <PDFDownloadLink
                document={<InvoicePDF invoice={invoice} profile={profile} client={invoice.clients} />}
                fileName={`facture_${invoice.number}.pdf`}
                className="px-6 py-3 bg-sky-600 text-slate-950 font-bold rounded-xl hover:bg-sky-500 transition-all flex items-center gap-2 shadow-lg shadow-sky-600/20"
              >
              {({ loading }) => (
                loading ? <Loader2 size={18} className="animate-spin" /> : <><Download size={18} /> PDF</>
              )}
            </PDFDownloadLink>
          </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <div id="invoice-document" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 md:rounded-[1rem] shadow-2xl overflow-hidden">
            <div className="p-8 md:p-12 space-y-10 min-h-[1050px] flex flex-col">
                <div className="flex justify-between items-start gap-8">
                  <div className="space-y-4">
                     {profile?.logo_url ? (
                       <img src={profile.logo_url} alt="Logo" className="w-24 h-24 object-contain rounded-xl" />
                       ) : (
                         <div className="w-20 h-20 bg-sky-600 rounded-2xl flex items-center justify-center text-slate-950 font-bold text-3xl shadow-xl shadow-sky-600/20">
                           {profile?.company_name?.charAt(0) || 'S'}
                         </div>
                       )}
                     <div className="space-y-1">
                        <p className="font-bold text-xl text-slate-900 dark:text-white uppercase tracking-tight">{profile?.company_name}</p>
                        <p className="text-sm text-slate-500 max-w-[280px] leading-relaxed">{profile?.address}</p>
                        <p className="text-sm text-slate-500">{profile?.phone}</p>
                        {profile?.email && <p className="text-sm text-slate-500">{profile.email}</p>}
                        {profile?.tax_id && <p className="text-xs font-bold text-slate-400 mt-2 italic">IFU/NIF: {profile.tax_id}</p>}
                     </div>
                  </div>
                  <div className="text-right space-y-4">
                       <div className="bg-slate-900 dark:bg-sky-600 text-white dark:text-slate-950 px-6 py-4 rounded-2xl inline-block">
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-70 mb-1">{invoice.type === 'quote' ? 'Devis' : 'Facture'}</p>
                        <p className="text-2xl font-bold tracking-tighter">N° {invoice.number}</p>
                     </div>
                     <div className="space-y-1">
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Date d'émission</p>
                        <p className="font-bold text-slate-800 dark:text-slate-200">{new Date(invoice.issue_date).toLocaleDateString('fr-FR')}</p>
                     </div>
                  </div>
                </div>

                <div className="flex justify-between items-start gap-8 pt-8 border-t border-slate-100 dark:border-slate-800">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-2">Informations de paiement</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400 max-w-[250px] leading-relaxed italic">
                      {profile?.payment_info || 'Virement bancaire ou chèque à l\'ordre de ' + profile?.company_name}
                    </p>
                  </div>
                  <div className="text-right space-y-1">
                     <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-2">Destinataire</p>
                     <p className="text-xl font-bold text-slate-900 dark:text-white">{invoice.clients?.name}</p>
                     {invoice.clients?.company_name && <p className="text-sm font-bold text-slate-600 dark:text-slate-400">{invoice.clients.company_name}</p>}
                     <p className="text-sm text-slate-500 max-w-[250px] ml-auto">{invoice.clients?.address}</p>
                     <p className="text-sm text-slate-500">{invoice.clients?.email}</p>
                  </div>
                </div>

                <div className="flex-grow space-y-6 pt-8">
                  <div className="grid grid-cols-12 gap-4 border-b-2 border-slate-900 dark:border-slate-700 pb-4">
                    <div className="col-span-7 text-[10px] font-bold uppercase tracking-widest text-slate-900 dark:text-slate-400">Désignation des prestations</div>
                    <div className="col-span-1 text-[10px] font-bold uppercase tracking-widest text-slate-900 dark:text-slate-400 text-center">Qté</div>
                    <div className="col-span-2 text-[10px] font-bold uppercase tracking-widest text-slate-900 dark:text-slate-400 text-right">Prix Unitaire</div>
                    <div className="col-span-2 text-[10px] font-bold uppercase tracking-widest text-slate-900 dark:text-slate-400 text-right">Montant</div>
                  </div>
                  <div className="space-y-1">
                    {invoice.invoice_items?.map((item: any) => (
                      <div key={item.id} className="grid grid-cols-12 gap-4 items-center py-4 border-b border-slate-50 dark:border-slate-800/50">
                        <div className="col-span-7">
                          <p className="font-bold text-sm text-slate-800 dark:text-slate-200">{item.description}</p>
                        </div>
                          <div className="col-span-1 text-center text-slate-500 font-bold text-xs">{item.quantity}</div>
                          <div className="col-span-2 text-right text-slate-500 font-bold text-xs">{formatCurrency(item.unit_price, invoice.currency)}</div>
                          <div className="col-span-2 text-right font-bold text-sm text-slate-900 dark:text-white">{formatCurrency(item.amount, invoice.currency)}</div>
                        </div>
                      ))}
                    </div>
                  </div>
  
                  <div className="flex justify-between items-end pt-8 border-t-2 border-slate-900 dark:border-slate-700 mt-auto">
                    <div className="space-y-6 max-w-[300px]">
                      {invoice.notes && (
                        <div className="space-y-2">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Notes & Conditions</p>
                          <p className="text-[11px] text-slate-500 font-medium leading-relaxed italic pr-6">{invoice.notes}</p>
                        </div>
                      )}
                      {invoice.signature && (
                         <div className="space-y-2">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Signature & Cachet</p>
                              <img src={invoice.signature} alt="Signature" className="h-16 object-contain" />
                         </div>
                      )}
                    </div>
                    <div className="w-full max-w-[280px] space-y-4">
                      <div className="flex justify-between text-xs font-bold text-slate-500 uppercase tracking-widest">
                        <span>Sous-total HT</span>
                        <span className="text-slate-900 dark:text-white">{formatCurrency(invoice.subtotal, invoice.currency)}</span>
                      </div>
                      <div className="flex justify-between text-xs font-bold text-slate-500 uppercase tracking-widest">
                        <span>TVA ({invoice.tax_rate}%)</span>
                        <span className="text-slate-900 dark:text-white">{formatCurrency(invoice.tax_amount, invoice.currency)}</span>
                      </div>
                      <div className="flex justify-between items-end pt-6 border-t border-slate-100 dark:border-slate-800">
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-sky-600 mb-1">Total TTC</span>
                        <span className="text-4xl font-bold text-sky-600 tracking-tighter">{formatCurrency(invoice.total_amount, invoice.currency)}</span>
                      </div>
                    </div>
                </div>

                <div className="pt-12 text-center border-t border-slate-100 dark:border-slate-800 mt-12">
                   <p className="text-[9px] text-slate-400 font-medium uppercase tracking-widest">
                      {profile?.company_name} — {profile?.address} — {profile?.phone}
                   </p>
                   <p className="text-[8px] text-slate-300 mt-1 italic">Généré par SmartDevis Africa</p>
                </div>
            </div>
          </div>
        </div>

        <div className="space-y-6 no-print">
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2rem] text-white shadow-xl">
             <h3 className="text-xl font-bold mb-6">Actions de document</h3>
             <div className="space-y-4">
                  <button 
                    onClick={sendEmail}
                    disabled={isSending}
                    className="w-full py-4 bg-sky-600 text-slate-950 font-bold rounded-2xl hover:bg-sky-500 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                  {isSending ? <Loader2 size={20} className="animate-spin" /> : <Mail size={20} />}
                  {isSending ? 'Envoi en cours...' : 'Envoyer par email'}
                </button>
                  <button className="w-full py-4 bg-slate-800 text-slate-300 font-bold rounded-2xl hover:bg-slate-700 transition-all flex items-center justify-center gap-3" onClick={() => window.print()}>
                    <Printer size={20} />
                    Imprimer
                  </button>
                    <button 
                      onClick={async () => {
                          const { data: items } = await supabase.from('invoice_items').select('*').eq('invoice_id', id)
                          const newInvoice = {
                              ...invoice,
                              id: undefined,
                              number: `${invoice.number}-COPY`,
                              status: 'draft',
                              amount_paid: 0,
                              last_payment_at: null,
                              created_at: new Date().toISOString()
                          }
                          delete newInvoice.id; delete newInvoice.clients; delete newInvoice.invoice_items;
                          const { data: created, error } = await supabase.from('invoices').insert([newInvoice]).select().single()
                          if (!error && created) {
                              if (items) {
                                  await supabase.from('invoice_items').insert(items.map(i => ({ ...i, id: undefined, invoice_id: created.id })))
                              }
                              toast('Document dupliqué !')
                              router.push(`/dashboard/invoices/${created.id}`)
                          }
                      }}
                      className="w-full py-4 bg-slate-800 text-slate-300 font-bold rounded-2xl hover:bg-slate-700 transition-all flex items-center justify-center gap-3"
                    >
                      <FileText size={20} />
                      Dupliquer
                    </button>

                    {invoice.type === 'quote' && (
                      <div className="pt-6 border-t border-slate-800 mt-6 space-y-4">
                        <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Gestion des Acomptes</p>
                        <div className="grid grid-cols-3 gap-2">
                          <button 
                            onClick={() => generateDepositInvoice(30)}
                            disabled={isGeneratingDeposit}
                            className="py-3 px-2 text-[10px] font-bold uppercase rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20 hover:bg-amber-500 hover:text-slate-950 transition-all disabled:opacity-50"
                          >
                            30%
                          </button>
                          <button 
                            onClick={() => generateDepositInvoice(50)}
                            disabled={isGeneratingDeposit}
                            className="py-3 px-2 text-[10px] font-bold uppercase rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20 hover:bg-amber-500 hover:text-slate-950 transition-all disabled:opacity-50"
                          >
                            50%
                          </button>
                          <button 
                            onClick={() => {
                              const p = prompt('Pourcentage de l\'acompte ?', '40')
                              if (p) generateDepositInvoice(Number(p))
                            }}
                            disabled={isGeneratingDeposit}
                            className="py-3 px-2 text-[10px] font-bold uppercase rounded-xl bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700 hover:text-white transition-all disabled:opacity-50"
                          >
                            Perso
                          </button>
                        </div>
                      </div>
                    )}

                <div className="pt-6 border-t border-slate-800 mt-6">
                   <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">Mettre à jour le statut</p>
                   <div className="grid grid-cols-2 gap-2">
                        <button 
                          onClick={() => updateStatus('paid')}
                          className={cn(
                            "py-2 px-3 text-[10px] font-bold uppercase rounded-lg border transition-all",
                            invoice.status === 'paid' ? "bg-emerald-500 text-slate-950 border-emerald-500" : "bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500 hover:text-slate-950"
                          )}
                        >
                          Payée
                        </button>
                        <button 
                          onClick={() => updateStatus('sent')}
                          className={cn(
                            "py-2 px-3 text-[10px] font-bold uppercase rounded-lg border transition-all",
                            invoice.status === 'sent' ? "bg-sky-500 text-slate-950 border-sky-500" : "bg-sky-500/10 text-sky-500 border-sky-500/20 hover:bg-sky-500 hover:text-slate-950"
                          )}
                        >
                        Envoyée
                      </button>
                      <button 
                        onClick={() => updateStatus('overdue')}
                        className={cn(
                          "py-2 px-3 text-[10px] font-bold uppercase rounded-lg border transition-all",
                          invoice.status === 'overdue' ? "bg-red-500 text-white border-red-500" : "bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500 hover:text-white"
                        )}
                      >
                        En retard
                      </button>
                      <button 
                        onClick={() => updateStatus('cancelled')}
                        className={cn(
                          "py-2 px-3 text-[10px] font-bold uppercase rounded-lg border transition-all",
                          invoice.status === 'cancelled' ? "bg-slate-700 text-white border-slate-700" : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700 hover:text-white"
                        )}
                      >
                        Annulée
                      </button>
                   </div>
                </div>
             </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-[2rem]">
             <h3 className="font-bold mb-4 flex items-center gap-2">
                <Clock size={18} className="text-sky-600" />
                Historique
             </h3>
             <div className="space-y-6">
                <div className="relative pl-6 border-l border-slate-100 dark:border-slate-800 space-y-1">
                   <div className="absolute -left-[5px] top-1 w-2 h-2 rounded-full bg-sky-600" />
                   <p className="text-xs font-bold">{new Date(invoice.created_at).toLocaleDateString()}</p>
                   <p className="text-xs text-slate-500 font-medium">Création de la facture</p>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  )
}
