'use client'

import { useEffect, useState, Suspense } from 'react'
import { createClient } from '@/lib/supabase'
import { CheckCircle2, Zap, Sparkles, ArrowRight, Loader2, Crown, Lock, BarChart3, Mail, FileText, X, Check, CreditCard, LayoutDashboard, ShieldCheck } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { useToast } from '@/components/ui/Toast'
import { motion, AnimatePresence } from 'framer-motion'

const PRO_PRICE_ID = 'price_1T5IcaBmzwVDZyYxBaHS89Pz'

function PaymentsContent() {
  const [loading, setLoading] = useState(false)
  const [portalLoading, setPortalLoading] = useState(false)
  const [pageLoading, setPageLoading] = useState(true)
  const [subscriptionStatus, setSubscriptionStatus] = useState<string>('free')
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const supabase = createClient()

  useEffect(() => {
    const fetchProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data } = await supabase
          .from('profiles')
          .select('subscription_status')
          .eq('id', user.id)
          .single()
        
        if (data) {
          setSubscriptionStatus(data.subscription_status || 'free')
        }
      }
      setPageLoading(false)
    }

    fetchProfile()
    
    const success = searchParams.get('success')
    const canceled = searchParams.get('canceled')

    if (success === 'true') {
      toast('Paiement réussi ! Votre compte a été mis à jour en Pro.', 'success')
    } else if (canceled === 'true') {
      toast('Paiement annulé. Vous pouvez réessayer à tout moment.', 'info')
    }
  }, [searchParams, toast, supabase])

  const handleUpgrade = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId: PRO_PRICE_ID }),
      })

      const data = await response.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        throw new Error(data.error || 'Erreur lors de la création de la session de paiement')
      }
    } catch (err: any) {
      toast(err.message || 'Une erreur est survenue. Veuillez réessayer.', 'error')
      setLoading(false)
    }
  }

  const handlePortal = async () => {
    setPortalLoading(true)
    try {
      const response = await fetch('/api/stripe/portal', {
        method: 'POST',
      })

      const data = await response.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        throw new Error(data.error || 'Erreur lors de l\'accès au portail de facturation')
      }
    } catch (err: any) {
      toast(err.message || 'Une erreur est survenue. Veuillez réessayer.', 'error')
      setPortalLoading(false)
    }
  }

  const isPro = subscriptionStatus === 'pro' || subscriptionStatus === 'active'

  if (pageLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-slate-200 dark:border-slate-800 border-t-sky-600 rounded-full"
        />
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs animate-pulse">Chargement de vos options...</p>
      </div>
    )
  }

  return (
    <div className="space-y-12 pb-20 max-w-5xl mx-auto">
      <header className="relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 dark:bg-sky-950 border border-sky-200 dark:border-sky-800 text-sky-600 text-xs font-bold uppercase tracking-widest mb-4">
            <Crown size={12} />
            Abonnements
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 bg-gradient-to-r from-slate-950 to-slate-600 dark:from-white dark:to-slate-400 bg-clip-text text-transparent">
            Passez à la vitesse supérieure
          </h1>
          <p className="text-slate-500 text-lg font-medium max-w-2xl">
            Optimisez votre activité avec des outils d&apos;IA avancés, des envois illimités et un support prioritaire.
          </p>
        </motion.div>
      </header>

      <AnimatePresence>
        {isPro && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col md:flex-row items-center gap-6 p-8 bg-sky-600 dark:bg-sky-500 text-slate-950 rounded-[2rem] shadow-xl shadow-sky-600/20 relative overflow-hidden"
            >
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />
            
            <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center flex-shrink-0">
              <Crown size={32} className="text-white" />
            </div>
            
            <div className="text-center md:text-left flex-grow">
              <h3 className="font-bold text-2xl mb-1">Abonnement Pro Actif</h3>
              <p className="text-sky-100 font-medium">Vous bénéficiez de toutes les fonctionnalités premium sans limites.</p>
            </div>

            <button
              onClick={handlePortal}
              disabled={portalLoading}
              className="px-6 py-3 bg-white text-sky-600 hover:bg-sky-50 rounded-2xl font-bold text-sm transition-all flex items-center gap-2 flex-shrink-0 disabled:opacity-50"
            >
              {portalLoading ? <Loader2 size={18} className="animate-spin" /> : <CreditCard size={18} />}
              Gérer mon abonnement
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* FREE PLAN */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-10 flex flex-col h-full relative group hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
        >
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
              <LayoutDashboard size={14} />
              Plan Starter
            </p>
            <div className="flex items-end gap-1">
              <span className="text-5xl font-bold text-slate-950 dark:text-white">0 FCFA</span>
              <span className="text-slate-400 font-medium pb-2">/mois</span>
            </div>
            <p className="text-slate-500 font-medium mt-3 leading-relaxed">Parfait pour tester les fonctionnalités de base et démarrer votre activité.</p>
          </div>

          <ul className="space-y-4 mb-10 flex-grow">
            {[
              { text: '5 documents par mois', included: true },
              { text: 'Gestion des clients limitée', included: true },
              { text: 'Modèles de base', included: true },
              { text: 'Génération par IA (limité)', included: true },
              { text: 'Envoi par e-mail direct', included: false },
              { text: 'Analyses de performance', included: false },
              { text: 'Support prioritaire', included: false },
            ].map((item, i) => (
              <li key={i} className="flex items-center gap-4">
                {item.included ? (
                  <div className="w-6 h-6 rounded-full bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center flex-shrink-0 border border-emerald-100 dark:border-emerald-500/20">
                    <Check size={14} className="text-emerald-600 dark:text-emerald-400" />
                  </div>
                ) : (
                  <div className="w-6 h-6 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center flex-shrink-0 border border-slate-100 dark:border-slate-700">
                    <X size={14} className="text-slate-400" />
                  </div>
                )}
                <span className={`text-sm font-medium ${item.included ? 'text-slate-700 dark:text-slate-300' : 'text-slate-400'}`}>
                  {item.text}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-auto">
            <div className={`w-full py-4 rounded-2xl text-center font-bold text-sm ${!isPro ? 'bg-slate-100 dark:bg-slate-800 text-slate-500' : 'border border-slate-200 dark:border-slate-700 text-slate-400 opacity-50'}`}>
              {!isPro ? 'Plan Actuel' : 'Déclasser'}
            </div>
          </div>
        </motion.div>

        {/* PRO PLAN */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-slate-950 border-2 border-sky-500/50 rounded-[2.5rem] p-10 flex flex-col h-full relative overflow-hidden shadow-2xl shadow-sky-900/30 ring-4 ring-sky-500/5"
        >
            <div className="absolute top-8 right-8">
              <div className="bg-sky-600 text-slate-950 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-[0.2em] shadow-lg shadow-sky-900/40">
                Recommandé
              </div>
            </div>

          <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-sky-600/20 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-sky-500 to-transparent" />

          <div className="mb-8 relative z-10">
            <p className="text-xs font-bold uppercase tracking-widest text-sky-400 mb-4 flex items-center gap-2">
              <Zap size={14} className="fill-sky-400" />
              Plan Smart Pro
            </p>
            <div className="flex items-end gap-1">
              <span className="text-5xl font-bold text-white">5 000 FCFA</span>
              <span className="text-sky-400/70 font-medium pb-2">/mois</span>
            </div>
            <p className="text-slate-400 font-medium mt-3 leading-relaxed">La solution complète pour les professionnels exigeants qui veulent automatiser leur croissance.</p>
          </div>

          <ul className="space-y-4 mb-10 flex-grow relative z-10">
            {[
              { text: 'Documents & Devis illimités', icon: <FileText size={14} /> },
              { text: 'Intelligence Artificielle Premium', icon: <Sparkles size={14} /> },
              { text: 'Emails transactionnels automatiques', icon: <Mail size={14} /> },
              { text: 'Analyses & Statistiques avancées', icon: <BarChart3 size={14} /> },
              { text: 'Support Prioritaire 24/7', icon: <Zap size={14} /> },
              { text: 'Export PDF Premium sans filigrane', icon: <CheckCircle2 size={14} /> },
              { text: 'Signature digitale sécurisée', icon: <Check size={14} /> },
            ].map((item, i) => (
              <li key={i} className="flex items-center gap-4 group">
                <div className="w-6 h-6 rounded-full bg-sky-500/20 border border-sky-500/30 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <span className="text-sky-400">{item.icon}</span>
                </div>
                <span className="text-sm font-medium text-slate-200">{item.text}</span>
              </li>
            ))}
          </ul>

          <div className="relative z-10 mt-auto">
            {isPro ? (
              <div className="w-full py-4 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-sky-400 font-bold text-center text-sm flex items-center justify-center gap-2">
                <ShieldCheck size={18} />
                Abonnement Actif
              </div>
            ) : (
                <button
                  onClick={handleUpgrade}
                  disabled={loading}
                  className="w-full py-5 rounded-2xl bg-sky-600 hover:bg-sky-500 text-slate-950 font-bold text-sm transition-all hover:shadow-[0_0_30px_rgba(2,132,199,0.4)] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Préparation du paiement...
                  </>
                ) : (
                  <>
                    Passer au Plan Pro
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            )}
          </div>
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8"
      >
        {[
          { icon: <Lock className="text-sky-600" />, title: 'Paiement Sécurisé', desc: 'Vos transactions sont chiffrées de bout en bout via Stripe.' },
          { icon: <Zap className="text-amber-500" />, title: 'Accès Immédiat', desc: 'Vos fonctionnalités sont débloquées dès la confirmation.' },
          { icon: <CheckCircle2 className="text-emerald-500" />, title: 'Zéro Engagement', desc: 'Annulez en un clic à tout moment sans frais cachés.' },
        ].map((item, i) => (
          <div key={i} className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 flex flex-col gap-4 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center flex-shrink-0 border border-slate-100 dark:border-slate-700">
              {item.icon}
            </div>
            <div>
              <p className="font-bold text-lg mb-2">{item.title}</p>
              <p className="text-slate-500 text-sm font-medium leading-relaxed">{item.desc}</p>
            </div>
          </div>
        ))}
      </motion.div>

      {!isPro && (
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="bg-slate-50 dark:bg-slate-900/50 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2.5rem] p-12 text-center"
        >
          <div className="max-w-xl mx-auto space-y-4">
            <h4 className="text-slate-400 text-xs font-bold uppercase tracking-[0.3em]">Mode Test Uniquement</h4>
            <p className="text-slate-600 dark:text-slate-400 text-base font-medium">
              Nous utilisons Stripe en mode test. Utilisez la carte suivante pour tester l&apos;activation :
            </p>
            <div className="inline-block bg-white dark:bg-slate-900 px-6 py-4 rounded-2xl border border-slate-200 dark:border-slate-800 font-mono text-xl text-sky-600 shadow-sm">
              4242 4242 4242 4242
            </div>
            <p className="text-slate-400 text-xs italic">Valide avec n&apos;importe quelle date future et n&apos;importe quel CVC.</p>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default function PaymentsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center h-96 gap-4">
          <Loader2 className="w-12 h-12 animate-spin text-sky-600 opacity-20" />
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">Initialisation...</p>
        </div>
      }
    >
      <PaymentsContent />
    </Suspense>
  )
}
