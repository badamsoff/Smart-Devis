'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ThemeSwitcher } from '@/components/ThemeSwitcher'
import { ArrowLeft, Lock, Mail, Sparkles, Zap } from 'lucide-react'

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
    <div className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors flex flex-col">
      <nav className="p-6 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-2 group text-slate-500 hover:text-sky-600 transition-colors">
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span className="font-bold">Accueil</span>
        </Link>
        <ThemeSwitcher />
      </nav>

      <div className="flex-1 flex items-center justify-center px-6 pb-20">
        <div className="w-full max-w-md">
          <div className="mb-10 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-sky-600 rounded-2xl mb-6 shadow-xl shadow-sky-600/20">
              <Zap className="text-slate-950 fill-slate-950" size={32} />
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-600/10 border border-sky-600/20 text-sky-600 dark:text-sky-400 text-xs font-bold mb-6 uppercase tracking-wider block mx-auto w-fit">
              <Sparkles size={14} />
              Accès gratuit à vie
            </div>
            <h1 className="text-4xl font-bold tracking-tight mb-3">Rejoignez-nous.</h1>
            <p className="text-slate-500 font-medium">Commencez à générer des devis pro en 60s</p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900/50 p-8 rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-sm">
            <form onSubmit={handleRegister} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold uppercase tracking-wider text-slate-500">Email professionnel</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full pl-12 pr-4 py-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-sky-600 transition-all font-medium"
                    placeholder="nom@exemple.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold uppercase tracking-wider text-slate-500">Mot de passe</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full pl-12 pr-4 py-4 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-sky-600 transition-all font-medium"
                    placeholder="Minimum 6 caractères"
                  />
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl text-red-600 dark:text-red-400 text-sm font-medium">
                  {error}
                </div>
              )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-5 bg-sky-600 text-slate-950 font-bold rounded-2xl hover:bg-sky-500 transition-all active:scale-[0.98] disabled:opacity-50 shadow-xl shadow-sky-600/20"
                >
                {loading ? 'Création...' : "Créer mon compte"}
              </button>
            </form>
          </div>

          <p className="mt-8 text-center text-slate-500 font-medium">
            Déjà inscrit ?{' '}
            <Link href="/auth/login" className="text-sky-600 font-bold hover:underline">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
