'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { Shield, CheckCircle2, AlertCircle, Loader2, ArrowRight, UserPlus, Zap } from 'lucide-react'
import Link from 'next/link'
import { useToast } from '@/components/ui/Toast'

export default function JoinTeamPage() {
  const { id: invitationId } = useParams()
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createClient()
  
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [invitation, setInvitation] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    checkInvitation()
    checkUser()
  }, [invitationId])

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    setUser(user)
  }

  const checkInvitation = async () => {
    try {
      // We use a service role or a public view for this because the user might not be logged in or have access yet
      // For now, let's try a regular fetch. If RLS blocks it, we might need a RPC or a less restrictive policy for 'invited' status
        const { data, error } = await supabase
          .from('team_members')
          .select('*, profiles(company_name, subscription_status)')
          .eq('id', invitationId)
          .single()

      if (error) throw new Error('Invitation introuvable ou expirée.')
      
      if (data.status === 'active') {
        setError('Cette invitation a déjà été acceptée.')
      }

      setInvitation(data)
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

    const handleJoin = async () => {
      if (!user) {
        router.push(`/auth/login?returnTo=/join/${invitationId}`)
        return
      }

      if (user.email.toLowerCase() !== invitation.email.toLowerCase()) {
        toast(`Cette invitation est destinée à ${invitation.email}. Vous êtes connecté avec ${user.email}.`, 'error')
        return
      }

      setProcessing(true)
      try {
        // 1. Update team member status
        const { error: memberError } = await supabase
          .from('team_members')
          .update({
            user_id: user.id,
            status: 'active'
          })
          .eq('id', invitationId)

        if (memberError) throw memberError

        // 2. PRO INHERITANCE: If the team is Pro, the joining user becomes Pro too (only if they have an account/profile)
        if (invitation.profiles?.subscription_status === 'pro') {
          // Check if profile exists (redundant but safe)
          const { error: profileError } = await supabase
            .from('profiles')
            .update({ subscription_status: 'pro' })
            .eq('id', user.id)
          
          if (profileError) {
            console.error('Error upgrading member to pro:', profileError)
          }
        }

        toast('Bienvenue dans l\'équipe !')
        router.push('/dashboard')
      } catch (err: any) {
        toast(err.message, 'error')
      } finally {
        setProcessing(false)
      }
    }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-6">
        <Loader2 className="w-12 h-12 text-sky-600 animate-spin mb-4" />
        <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-xs">Vérification de l'invitation...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6 selection:bg-sky-500 selection:text-white">
      <div className="max-w-xl w-full">
        {/* Logo */}
          <div className="flex justify-center mb-12">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-12 h-12 bg-sky-600 rounded-[1.25rem] flex items-center justify-center text-slate-950 shadow-xl shadow-sky-600/20 rotate-3">
                <Zap size={24} fill="currentColor" />
              </div>
              <span className="text-3xl font-bold tracking-tighter">SmartDevis</span>
            </Link>
          </div>

        <div className="bg-white dark:bg-slate-900 rounded-[3rem] p-10 md:p-16 border border-slate-200 dark:border-slate-800 shadow-[0_32px_128px_-16px_rgba(0,0,0,0.1)] relative overflow-hidden">
          {/* Decorative background */}
          <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-64 h-64 bg-sky-600/10 blur-[80px] rounded-full" />
          
          {error ? (
            <div className="relative z-10 text-center space-y-8">
              <div className="w-20 h-20 bg-red-50 dark:bg-red-950/30 text-red-600 rounded-[2rem] flex items-center justify-center mx-auto shadow-inner">
                <AlertCircle size={40} />
              </div>
              <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight">Oups !</h1>
                <p className="text-slate-500 font-medium leading-relaxed">{error}</p>
              </div>
              <Link href="/" className="inline-flex items-center gap-2 text-sky-600 font-bold uppercase tracking-widest text-xs hover:underline pt-4">
                Retour à l'accueil
                <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <div className="relative z-10 text-center space-y-10">
              <div className="w-24 h-24 bg-sky-50 dark:bg-sky-500/10 text-sky-600 rounded-[2.5rem] flex items-center justify-center mx-auto shadow-inner group">
                <UserPlus size={48} className="group-hover:scale-110 transition-transform duration-500" />
              </div>
              
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-950 dark:bg-white text-white dark:text-slate-900 text-[10px] font-bold uppercase tracking-widest mb-2">
                  Invitation d'équipe
                </div>
                <h1 className="text-4xl font-bold tracking-tight leading-tight">
                  Rejoignez <span className="text-sky-600">{invitation?.profiles?.company_name}</span>
                </h1>
                <p className="text-slate-500 font-medium leading-relaxed max-w-sm mx-auto">
                  Vous avez été invité à collaborer en tant que <strong>{invitation?.role === 'admin' ? 'Administrateur' : 'Collaborateur'}</strong>.
                </p>
              </div>

              <div className="space-y-6 pt-4">
                {!user ? (
                  <div className="space-y-4">
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-400">Connectez-vous pour continuer</p>
                    <div className="grid grid-cols-1 gap-3">
                      <Link 
                        href={`/auth/login?returnTo=/join/${invitationId}`}
                        className="w-full py-5 bg-slate-950 dark:bg-white text-white dark:text-slate-900 font-bold rounded-2xl hover:opacity-90 transition-all flex items-center justify-center gap-3 shadow-xl active:scale-95"
                      >
                        Se connecter
                        <ArrowRight size={18} />
                      </Link>
                      <Link 
                        href={`/auth/register?returnTo=/join/${invitationId}`}
                        className="w-full py-5 bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 font-bold rounded-2xl hover:bg-slate-50 transition-all"
                      >
                        Créer un compte
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="p-6 bg-slate-50 dark:bg-slate-950 rounded-3xl border border-slate-100 dark:border-slate-800 flex items-center gap-4 text-left">
                      <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center font-bold text-sky-600 shadow-sm">
                        {user.email[0].toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Connecté en tant que</p>
                        <p className="font-bold truncate dark:text-slate-200">{user.email}</p>
                      </div>
                      <CheckCircle2 className="text-emerald-500" size={20} />
                    </div>

                      <button 
                        onClick={handleJoin}
                        disabled={processing}
                        className="w-full py-6 bg-sky-600 text-slate-950 font-bold rounded-[2rem] hover:bg-sky-500 transition-all flex items-center justify-center gap-3 shadow-2xl shadow-sky-600/30 active:scale-95 disabled:opacity-50"
                      >
                      {processing ? <Loader2 size={24} className="animate-spin" /> : <CheckCircle2 size={24} />}
                      {processing ? 'Action en cours...' : 'Accepter & Rejoindre l\'équipe'}
                    </button>
                    
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                      En rejoignant, vous acceptez les conditions d'utilisation de SmartDevis.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Support Link */}
        <p className="text-center mt-12 text-slate-400 font-bold uppercase tracking-widest text-[10px]">
          Besoin d'aide ? <Link href="#" className="text-sky-600 hover:underline">Contactez le support</Link>
        </p>
      </div>
    </div>
  )
}
