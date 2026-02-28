'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ThemeSwitcher } from '@/components/ThemeSwitcher'
import { ArrowLeft, Lock, Mail, Sparkles, Zap, Loader2, ShieldCheck, UserPlus } from 'lucide-react'
import { motion } from 'framer-motion'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

    const handleRegister = async (e: React.FormEvent) => {
      e.preventDefault()
      setLoading(true)
      setError(null)

      try {
        // 1. Appel de l'API personnalisée pour création auto-confirmée
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        })

        const data = await res.json()

        if (!res.ok) {
          throw new Error(data.error || 'Erreur lors de la création du compte')
        }

        // 2. Connexion immédiate sur le client pour obtenir la session
        const { error: loginError } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (loginError) {
          // On redirige vers login en cas d'erreur mineure de session, 
          // mais le compte est bien créé
          router.push('/auth/login')
        } else {
          router.push('/dashboard')
          router.refresh()
        }
      } catch (err: any) {
        setError(err.message)
        setLoading(false)
      }
    }

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors flex flex-col relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-sky-600/5 rounded-full blur-[120px] -mr-48 -mt-48 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-600/5 rounded-full blur-[100px] -ml-48 -mb-48 pointer-events-none" />

      <nav className="p-8 flex justify-between items-center relative z-10">
        <Link href="/" className="flex items-center gap-3 group text-slate-500 hover:text-sky-600 transition-all">
          <div className="w-10 h-10 bg-slate-100 dark:bg-slate-900 rounded-xl flex items-center justify-center group-hover:bg-sky-50 dark:group-hover:bg-sky-950/30 transition-colors">
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          </div>
          <span className="font-black text-[10px] uppercase tracking-widest">Retour Accueil</span>
        </Link>
        <ThemeSwitcher />
      </nav>

      <div className="flex-1 flex items-center justify-center px-6 pb-20 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg"
        >
          <div className="mb-12 text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-sky-600 rounded-[1.5rem] mb-8 shadow-2xl shadow-sky-600/30 ring-4 ring-sky-500/10">
              <Zap className="text-slate-950 fill-slate-950" size={32} />
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-600/10 border border-sky-600/20 text-sky-600 dark:text-sky-400 text-[10px] font-black uppercase tracking-[0.2em] mb-6">
              <Sparkles size={14} /> Accès Expert Gratuit
            </div>
            <h1 className="text-5xl font-black tracking-tighter mb-4 leading-none">Rejoignez-nous.</h1>
            <p className="text-slate-500 font-medium italic">Commencez à générer des devis pro en 60s.</p>
          </div>

          <div className="bg-white dark:bg-slate-900/50 p-12 rounded-[3.5rem] border border-slate-100 dark:border-slate-800 shadow-2xl shadow-slate-900/5 dark:shadow-none backdrop-blur-xl">
            <form onSubmit={handleRegister} className="space-y-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email Professionnel</label>
                <div className="relative group">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" size={20} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full pl-14 pr-6 py-5 bg-slate-50 dark:bg-slate-950 border-none rounded-2xl outline-none focus:ring-2 focus:ring-sky-600/20 transition-all font-bold text-sm"
                    placeholder="expert@entreprise.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Mot de passe sécurisé</label>
                <div className="relative group">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sky-600 transition-colors" size={20} />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full pl-14 pr-6 py-5 bg-slate-50 dark:bg-slate-950 border-none rounded-2xl outline-none focus:ring-2 focus:ring-sky-600/20 transition-all font-bold text-sm"
                    placeholder="Minimum 6 caractères"
                  />
                </div>
              </div>

              {error && (
                <div className="p-5 bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 rounded-2xl text-red-600 dark:text-red-400 text-xs font-bold leading-relaxed italic">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-5 bg-sky-600 text-slate-950 font-black rounded-2xl hover:bg-sky-500 transition-all active:scale-[0.98] disabled:opacity-50 shadow-2xl shadow-sky-600/30 text-[10px] uppercase tracking-[0.2em] flex items-center justify-center gap-3"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <UserPlus size={18} />}
                {loading ? 'Création du profil...' : 'Créer mon compte expert'}
              </button>
            </form>
          </div>

          <div className="mt-12 text-center space-y-4">
            <p className="text-slate-500 font-medium italic">
              Déjà membre de l'écosystème ?{' '}
              <Link href="/auth/login" className="text-sky-600 font-black hover:underline">
                Se connecter
              </Link>
            </p>
            <div className="flex items-center justify-center gap-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">
              <span>SmartDevis v1.2.5</span>
              <span>&bull;</span>
              <span>Propulsé par Gemini 1.5</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
