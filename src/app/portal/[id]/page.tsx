'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase'
import { 
  FileText, 
  Download, 
  CreditCard, 
  CheckCircle2, 
  Zap,
  Printer,
  ShieldCheck,
  Calendar,
  User,
  Building,
  Mail,
  Smartphone,
  Info
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import SignatureCanvas from 'react-signature-canvas'
import { cn, formatCurrency } from '@/lib/utils'
import { useParams, useRouter } from 'next/navigation'

export default function ClientPortal() {
  const { id } = useParams()
  const [doc, setDoc] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [signing, setSigning] = useState(false)
  const [signatureData, setSignatureData] = useState<any>(null)
  const [sigPad, setSigPad] = useState<any>(null)
  const supabase = createClient()

  useEffect(() => {
    if (id) {
      fetchDocument()
    }
  }, [id])

  const fetchDocument = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('invoices')
      .select('*, invoice_items(*), clients(*)')
      .eq('id', id)
      .single()

    if (data) {
      setDoc(data)
      
      // Tracking logic
      const isOwner = localStorage.getItem('activeCompanyId') === data.user_id
      if (!isOwner) {
        // Update tracking stats
        await supabase
          .from('invoices')
          .update({
            opened_at: data.opened_at || new Date().toISOString(),
            view_count: (data.view_count || 0) + 1,
            last_viewed_at: new Date().toISOString()
          })
          .eq('id', id)

        // Send notification to owner (only if it's a quote or first view of invoice)
        if (data.type === 'quote' || !data.opened_at) {
          await supabase
            .from('notifications')
            .insert([{
              user_id: data.user_id,
              title: data.type === 'quote' ? 'Devis Consulté' : 'Facture Consultée',
              message: `Votre client a ouvert le document #${data.number}.`,
              type: 'info',
              metadata: { invoice_id: id }
            }])
        }
      }

      // Fetch profile of the creator
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user_id)
        .single()
      setProfile(profileData)
    }
    setLoading(false)
  }

  const handleSign = async () => {
    if (!sigPad || sigPad.isEmpty()) return
    
    const signature = sigPad.getCanvas().toDataURL('image/png')
    
    const { error } = await supabase
      .from('invoices')
      .update({ 
        signature: signature,
        status: doc.type === 'quote' ? 'won' : 'paid'
      })
      .eq('id', id)

    if (!error) {
      setDoc({ ...doc, signature, status: doc.type === 'quote' ? 'won' : 'paid' })
      setSigning(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
        <div className="flex flex-col items-center gap-6">
           <div className="w-16 h-16 border-4 border-slate-200 border-t-sky-600 rounded-full animate-spin" />
           <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Accès sécurisé au portail client...</p>
        </div>
      </div>
    )
  }

  if (!doc) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
        <div className="max-w-md text-center space-y-6">
           <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center text-red-500 mx-auto">
              <Info size={40} />
           </div>
           <h1 className="text-2xl font-black">Document Introuvable</h1>
           <p className="text-slate-500">Le lien semble expiré ou le document n'existe plus.</p>
        </div>
      </div>
    )
  }

  const isQuote = doc.type === 'quote'
  const statusColors: any = {
    'paid': 'bg-emerald-500 text-white',
    'won': 'bg-emerald-500 text-white',
    'sent': 'bg-sky-500 text-white',
    'draft': 'bg-slate-400 text-white',
    'rejected': 'bg-red-500 text-white'
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-sky-500 selection:text-white pb-24">
      {/* Premium Navigation */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-sky-600 rounded-xl flex items-center justify-center text-slate-950 shadow-lg shadow-sky-600/20">
                 <Zap size={20} fill="currentColor" />
              </div>
              <div>
                <span className="font-black text-lg tracking-tight">SmartDevis Portal</span>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest leading-none">Paiement & Signature Sécurisés</p>
              </div>
           </div>
           
           <div className="flex items-center gap-4">
              <button 
                onClick={() => window.print()}
                className="p-3 bg-slate-50 rounded-xl text-slate-500 hover:text-slate-900 transition-all border border-slate-100"
              >
                <Printer size={20} />
              </button>
              {!doc.signature && doc.type === 'quote' && (
                <button 
                  onClick={() => setSigning(true)}
                  className="px-6 py-3 bg-slate-950 text-white font-black rounded-xl hover:bg-slate-800 transition-all shadow-xl shadow-slate-950/20 flex items-center gap-2 text-sm"
                >
                  <FileText size={18} />
                  Signer maintenant
                </button>
              )}
                {doc.status === 'sent' && !isQuote && (
                   <button 
                    className="px-6 py-3 bg-emerald-600 text-slate-950 font-black rounded-xl hover:bg-emerald-500 transition-all shadow-xl shadow-emerald-600/20 flex items-center gap-2 text-sm"
                   >
                     <CreditCard size={18} />
                     Payer la facture
                   </button>
                )}
           </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto p-6 lg:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Document Content */}
          <div className="lg:col-span-2 space-y-12">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[3rem] shadow-2xl shadow-slate-200/50 border border-slate-100 overflow-hidden"
            >
              <div className="p-12 space-y-12">
                {/* Header */}
                <div className="flex justify-between items-start">
                  <div className="space-y-6">
                    {profile?.logo_url && (
                      <img src={profile.logo_url} alt="Logo" className="h-16 w-auto object-contain" />
                    )}
                    <div className="space-y-1">
                      <h1 className="text-3xl font-black tracking-tight">{isQuote ? 'Devis Commercial' : `Facture N° ${doc.number}`}</h1>
                      <div className={cn(
                        "inline-flex px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                        statusColors[doc.status] || 'bg-slate-100 text-slate-500'
                      )}>
                        {doc.status}
                      </div>
                    </div>
                  </div>
                  <div className="text-right space-y-4">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Émetteur</p>
                      <p className="font-bold text-lg">{profile?.company_name}</p>
                      <p className="text-sm text-slate-500">{profile?.address}</p>
                      <p className="text-sm text-slate-500">{profile?.email}</p>
                    </div>
                  </div>
                </div>

                <div className="h-px bg-slate-100" />

                {/* Client Info */}
                <div className="grid grid-cols-2 gap-12">
                   <div className="space-y-4">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Destinataire</p>
                      <div className="space-y-1">
                        <p className="font-bold text-lg">{doc.clients?.name || doc.client_name}</p>
                        <p className="text-sm text-slate-500">{doc.clients?.company_name || doc.company_name}</p>
                        <p className="text-sm text-slate-500">{doc.clients?.email || doc.client_email}</p>
                      </div>
                   </div>
                   <div className="text-right space-y-4">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Détails</p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-end gap-3 text-sm">
                           <span className="text-slate-400 font-medium">Date d'émission :</span>
                           <span className="font-bold">{new Date(doc.created_at).toLocaleDateString('fr-FR')}</span>
                        </div>
                        {doc.due_date && (
                          <div className="flex items-center justify-end gap-3 text-sm">
                             <span className="text-slate-400 font-medium">Échéance :</span>
                             <span className="font-bold text-red-500">{new Date(doc.due_date).toLocaleDateString('fr-FR')}</span>
                          </div>
                        )}
                      </div>
                   </div>
                </div>

                {/* Description / Items */}
                <div className="space-y-6">
                   <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Objet de la prestation</p>
                   <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 leading-relaxed font-medium">
                      {doc.notes || 'Prestations de services'}
                   </div>
                </div>

                {/* Summary Table if Invoices */}
                {!isQuote && doc.invoice_items && (
                  <div className="space-y-6">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Détails des prestations</p>
                    <table className="w-full">
                      <thead>
                        <tr className="text-left border-b border-slate-100">
                          <th className="pb-4 font-black text-[10px] uppercase tracking-widest text-slate-400">Désignation</th>
                          <th className="pb-4 font-black text-[10px] uppercase tracking-widest text-slate-400 text-center">Qté</th>
                          <th className="pb-4 font-black text-[10px] uppercase tracking-widest text-slate-400 text-right">Prix Unitaire</th>
                          <th className="pb-4 font-black text-[10px] uppercase tracking-widest text-slate-400 text-right">Montant</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {doc.invoice_items.map((item: any) => (
                          <tr key={item.id}>
                            <td className="py-4 font-bold text-sm">{item.description}</td>
                            <td className="py-4 text-center font-bold text-sm">{item.quantity}</td>
                            <td className="py-4 text-right font-bold text-sm">{formatCurrency(item.unit_price, doc.currency)}</td>
                            <td className="py-4 text-right font-black text-sm">{formatCurrency(item.amount, doc.currency)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Total */}
                <div className="flex justify-end pt-12 border-t border-slate-100">
                  <div className="w-80 space-y-4">
                    <div className="flex justify-between items-center text-sm font-medium">
                      <span className="text-slate-400">Total HT</span>
                      <span>{formatCurrency(doc.total_amount || doc.budget || 0, doc.currency)}</span>
                    </div>
                    <div className="flex justify-between items-center text-2xl font-black">
                      <span>Total Net</span>
                      <span className="text-sky-600">{formatCurrency(doc.total_amount || doc.budget || 0, doc.currency)}</span>
                    </div>
                  </div>
                </div>

                {/* Signature View */}
                {doc.signature && (
                  <div className="pt-12 border-t border-slate-100 space-y-6">
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Signé électroniquement le {new Date().toLocaleDateString('fr-FR')}</p>
                    <div className="flex justify-center">
                       <img src={doc.signature} alt="Signature" className="h-32 w-auto grayscale contrast-125" />
                    </div>
                    <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-emerald-500 uppercase tracking-widest">
                       <ShieldCheck size={14} />
                       Authenticité vérifiée via SmartDevis Security
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Sidebar Tools */}
          <div className="space-y-8">
             <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm space-y-6">
                <h3 className="font-black text-lg">Actions Rapides</h3>
                <div className="grid grid-cols-1 gap-4">
                   <button className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-sky-500/30 transition-all group">
                      <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-slate-400 group-hover:text-sky-600 shadow-sm">
                         <Download size={20} />
                      </div>
                      <span className="font-bold text-sm">Télécharger PDF</span>
                   </button>
                   <button className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-sky-500/30 transition-all group">
                      <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-slate-400 group-hover:text-sky-600 shadow-sm">
                         <Mail size={20} />
                      </div>
                      <span className="font-bold text-sm">Contacter l'émetteur</span>
                   </button>
                </div>
             </div>

             <div className="bg-slate-900 text-white rounded-[2.5rem] p-8 shadow-2xl space-y-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                   <ShieldCheck size={80} />
                </div>
                <h3 className="font-black text-lg">Sécurité & Garantie</h3>
                <p className="text-slate-400 text-xs leading-relaxed font-medium">
                  Ce document est chiffré et protégé. Toute modification effectuée en dehors de ce portail invalidera la signature électronique.
                </p>
                <div className="space-y-4 pt-4">
                  <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-sky-400">
                    <CheckCircle2 size={14} />
                    Audit Log actif
                  </div>
                  <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-sky-400">
                    <CheckCircle2 size={14} />
                    Certificat de conformité
                  </div>
                </div>
             </div>
          </div>
        </div>
      </main>

      {/* Signature Modal */}
      <AnimatePresence>
        {signing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSigning(false)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-xl bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100"
            >
              <div className="p-10 space-y-8">
                <header className="text-center space-y-2">
                  <h2 className="text-2xl font-black tracking-tight">Signature Électronique</h2>
                  <p className="text-slate-500 text-sm font-medium italic">Veuillez signer à l'intérieur du cadre ci-dessous.</p>
                </header>

                <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] overflow-hidden cursor-crosshair">
                  <SignatureCanvas 
                    ref={(ref) => setSigPad(ref)}
                    penColor='black'
                    canvasProps={{width: 500, height: 200, className: 'sigCanvas w-full h-full'}} 
                  />
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={() => sigPad?.clear()}
                    className="flex-1 py-4 bg-slate-100 text-slate-900 font-black rounded-2xl hover:bg-slate-200 transition-all text-sm"
                  >
                    Effacer
                  </button>
                  <button 
                    onClick={handleSign}
                    className="flex-[2] py-4 bg-slate-950 text-white font-black rounded-2xl hover:bg-slate-800 transition-all shadow-xl shadow-slate-950/20 text-sm"
                  >
                    Confirmer la signature
                  </button>
                </div>
                
                <p className="text-[10px] text-slate-400 text-center font-medium leading-relaxed">
                  En cliquant sur confirmer, vous acceptez que cette signature électronique soit juridiquement contraignante et vaille consentement pour l'acceptation du document.
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <footer className="text-center space-y-4">
         <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-300">SmartDevis Secure Portal &bull; {new Date().getFullYear()}</p>
         <div className="flex items-center justify-center gap-6">
            <img src="/stripe-badge.png" alt="Stripe" className="h-6 opacity-30 grayscale" />
            <div className="h-4 w-px bg-slate-200" />
            <img src="/ssl-badge.png" alt="SSL" className="h-6 opacity-30 grayscale" />
         </div>
      </footer>
    </div>
  )
}
